export function change(list,from,to,count){
  // Insert the new copies into the same slots when possible. Never edit list.
  const next={}
  for(const [k,n] of Object.entries(list)){
    if(k!==from||n>count)next[k]=n-(k===from?count:0)+(k===to?count:0)
    if(k===from&&!list[to])next[to]=count
  }
  return next
}
