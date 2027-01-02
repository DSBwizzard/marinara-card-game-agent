# Aces High 0.6.18 balance run

Run `node sim/tables.mjs 24 912029` with Node 24. See the [field results](field.txt). Every pair plays 24 seeds from both starting positions. The 32 entries include 21 opponent lists, two starters and nine other Legendary leads. The generator builds a fresh list each round for those nine. Grand Opening and First Message drafts use their own set plus basic Aces. Professor Mari drafts can also use both partners’ sets.

Each deck played 1,488 games. The field used 366 distinct cards in 23,808 games. The simulator checks for missing deck support before play. A card appearing in a duel does not establish that a player will find it useful.

- The Dottore Mari lists won 53.0% and 48.5%. Meticulous and Unbound led generated lists to 44.2% and 47.0%. Unbound stays outside the preset lists. Generated lists can include other Legendaries.
- Feral Mari’s Shiny things reached 44.4% after trading one Plug-in Poltergeist for a Mechanic. Watch this deck and Meticulous in player matches.
- Golden A won 49.1% going first and 58.2% going second. Her delayed win and zero-Prize rules make that gap worth following.
- Run `node sim/foundations.mjs 500 3845 starters` for the [starter comparison](starters.txt). House Edge won 54.3% against Call Your Shot. Across the wider field House Edge won 49.6% and Call Your Shot won 52.8%.

These results measure bot play. Further tuning should consider human experience with the opening hands, the tutorial and the weaker matchups.
