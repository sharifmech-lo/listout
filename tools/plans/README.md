# Test plans for "Read the plan"

14 made-up house plans (4 Kerala, 2 Tamil Nadu, 1 each Karnataka, Andhra Pradesh, Telangana, Delhi, Punjab, Rajasthan, Uttar Pradesh, Bihar) in different drawing styles; some as phone photos. Not real houses, not for building.

- `python3 gen.py` draws them with `truth.json` (the right lengths and rooms). `SD=100 PH=1 OUT=/tmp/x python3 gen.py` makes a new set, all as photos.
- `node test.js` compares what the phone finds with the truth (`DIR=/tmp/x` for another set). `node sc.js` tests the scale rules with stand-in AI answers.
