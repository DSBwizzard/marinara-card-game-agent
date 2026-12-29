# One-shot offline production via Marinara's illustration operation.
# No chat, gallery entry, direct provider access, or saved settings.
[CmdletBinding()]
param(
  [Parameter(Mandatory)][uri]$Engine,
  [Parameter(Mandatory)][string]$Folder,
  [Parameter(Mandatory)][string]$Model,
  [string[]]$Only,
  [switch]$Generate
)
$ErrorActionPreference='Stop'
if ($Engine.Scheme -ne 'https' -or $Engine.UserInfo -or $Engine.Query -or $Engine.AbsolutePath -ne '/') {throw 'An HTTPS Engine origin is required.'}
$base=$Engine.GetLeftPart([System.UriPartial]::Authority)
$folderPath=(Resolve-Path -LiteralPath $Folder).Path
$queue=Get-Content -LiteralPath (Join-Path $folderPath 'queue.json') -Encoding utf8 -Raw | ConvertFrom-Json
$api="$base/api/characters/avatar-generation"
function Get-SelectedImageConnection {
  $all=Invoke-RestMethod -Uri "$base/api/connections" -TimeoutSec 20 -MaximumRedirection 0
  $matchesFound=@($all | Where-Object {$_.provider -eq 'image_generation' -and "$($_.defaultForAgents)" -eq 'true'})
  if($matchesFound.Count -ne 1 -or $matchesFound[0].model -cne $Model){ throw 'The default Images model does not match the requested model.' }
  if(@($all|Where-Object {$_.provider -eq 'image_generation' -and "$($_.fallbackForAgents)" -eq 'true'}).Count){throw 'An Image fallback could cause extra submissions.'}
  return $matchesFound[0].id
}
function Save-Record([string]$FileName,$Record){
  $data=[Text.Encoding]::UTF8.GetBytes(($Record | ConvertTo-Json -Depth 8))
  $stream=[IO.File]::Open($FileName,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write)
  try{$stream.Write($data,0,$data.Length)}finally{$stream.Dispose()}
}
$connection=Get-SelectedImageConnection
$seen=@{}
foreach($card in $queue){
  if($card.id -cnotmatch '^[A-Z][A-Z0-9]{0,11}$' -or $seen[$card.id] -or !$card.prompt -or !$card.negativePrompt){throw 'Invalid card brief'}
  $seen[$card.id]=$true
}
foreach($id in $Only){if(!$seen[$id]){throw 'Unknown card selection'}}
foreach($card in $queue){
  $id=$card.id
  if($Only -and $id -notin $Only){continue}
  $prefix=Join-Path $folderPath $id
  if(Test-Path -LiteralPath "$prefix.complete.json"){
    $done=Get-Content -LiteralPath "$prefix.complete.json" -Raw | ConvertFrom-Json
    if($done.sha256 -ne (Get-FileHash -LiteralPath "$prefix.$($done.ext)" -Algorithm SHA256).Hash){throw "Check saved output for $id"}
    continue
  }
  if(Test-Path -LiteralPath "$prefix.attempt.json"){throw "$id has an outstanding submission. Check the provider before retrying."}
  $body=@{name="cards-$($id.ToLowerInvariant())";purpose='cover';appearance=$card.prompt;connectionId=$connection;width=$card.width;height=$card.height}
  $pre=Invoke-RestMethod -Method Post -Uri "$api/preview" -ContentType 'application/json; charset=utf-8' -Body ($body|ConvertTo-Json) -MaximumRedirection 0 -TimeoutSec 30
  $item=$pre.items[0]
  if($pre.items.Count -ne 1 -or $item.kind -ne 'illustration' -or $item.id -cne "cover:$($body.name)" -or $item.width -ne $card.width -or $item.height -ne $card.height){throw "Unexpected illustration preview for $id"}
  if(!$Generate){Write-Output "Preview $id $($item.width) x $($item.height)";continue}
  if((Get-SelectedImageConnection) -cne $connection){throw 'Image connection changed during the job.'}
  $body.promptOverrides=@(@{id=$item.id;prompt=$card.prompt;negativePrompt=$card.negativePrompt})
  Save-Record "$prefix.attempt.json" @{card=$id;model=$Model;started=[datetime]::UtcNow.ToString('o');brief=$card}
  try{
    $reply=Invoke-RestMethod -Method Post -Uri $api -ContentType 'application/json; charset=utf-8' -Body ($body|ConvertTo-Json -Depth 6 -Compress) -TimeoutSec 600 -MaximumRedirection 0
  }catch{
    $status=$_.Exception.Response.StatusCode
    throw "$id submission ended with $status. No automatic resubmission."
  }
  if($reply.image -cnotmatch '^data:image/(png|webp|jpeg);base64,'){throw "No valid image for $id"}
  $ext=$Matches[1]
  $bytes=[Convert]::FromBase64String($reply.image.Substring($reply.image.IndexOf(',')+1))
  $file="$prefix.$ext"
  $stream=[IO.File]::Open($file,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write)
  try{$stream.Write($bytes,0,$bytes.Length)}finally{$stream.Dispose()}
  $correct=($reply.model -eq $Model -and $reply.generation.connectionId -eq $connection)
  Save-Record "$prefix.complete.json" @{card=$id;model=$reply.model;ext=$ext;seed=$reply.generation.seed;matched=$correct;sha256=(Get-FileHash -Algorithm SHA256 -LiteralPath $file).Hash;completed=[datetime]::UtcNow.ToString('o')}
  if(!$correct){throw "Unexpected image provider or model on $id. Result preserved for review."}
  Write-Output "Completed $id $ext $($bytes.Length) bytes"
}
