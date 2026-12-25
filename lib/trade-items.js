/* ListOut – ready items for Wood & hardware, Finishing, Metal & glass (25 Dec 2026). Data only; the page is lib/all-trades.js.
   Common market sizes, to be checked against real lists from carpenters, painters, welders (owner will send them).
   A section: { id, tab, t: title, unit, step, brands, opts: [{ k, l: label, v: values, d: default, text: free typing }], rows: [[name, Malayalam, sizes, unit?]] }
   A chosen option goes into the item's name in [ ], as everywhere in ListOut: Plywood [BWP (Marine)] [8 x 4 ft]. */
(function () {
 const N = ['Normal'], SHEET = { k: 'sheet', l: 'Sheet size', v: ['8 x 4 ft', '7 x 4 ft', '6 x 4 ft', '8 x 3 ft', '7 x 3 ft', '6 x 3 ft'], d: '8 x 4 ft' };
 window.LO_TRADE_ITEMS = {
  Wood: [
   { id: 'ply', tab: 'Plywood', t: 'Plywood', unit: 'Sheets', step: 1, brands: ['CenturyPly', 'Greenply', 'Kitply', 'Archidply', 'Sharon'], opts: [{ k: 'grade', l: 'Grade', v: ['MR', 'BWR', 'BWP (Marine)'], d: '' }, SHEET],
     rows: [['Plywood', 'പ്ലൈവുഡ്', ['4 mm', '6 mm', '9 mm', '12 mm', '16 mm', '18 mm', '19 mm', '25 mm']]] },
   { id: 'board', tab: 'Boards', t: 'Boards', unit: 'Sheets', step: 1, brands: ['Action Tesa', 'Greenpanel', 'CenturyPly', 'Greenply'], opts: [SHEET],
     rows: [['MDF Board', 'എം ഡി എഫ്', ['6 mm', '8 mm', '12 mm', '18 mm']], ['HDHMR Board', 'എച്ച് ഡി എച്ച് എം ആർ', ['6 mm', '8 mm', '12 mm', '18 mm']], ['Multiwood (PVC Foam Board)', 'മൾട്ടിവുഡ്', ['6 mm', '12 mm', '18 mm']],
      ['WPC Board', 'ഡബ്ല്യു പി സി', ['12 mm', '18 mm']], ['Block Board', 'ബ്ലോക്ക് ബോർഡ്', ['19 mm', '25 mm']], ['Particle Board', 'പാർട്ടിക്കിൾ ബോർഡ്', ['12 mm', '18 mm']]] },
   { id: 'lam', tab: 'Laminate', t: 'Laminate & Edge Band', unit: 'Sheets', step: 1, brands: ['Merino', 'Greenlam', 'CenturyLaminates', 'Royale Touche', 'Virgo'], opts: [{ k: 'code', l: 'Design / colour code', text: true, d: '' }],
     rows: [['Laminate (Mica)', 'മൈക്ക', ['1 mm', '0.8 mm']], ['Veneer Sheet', 'വെനീർ', N], ['Edge Band Tape (PVC)', 'എഡ്ജ് ബാൻഡ്', ['22 mm x 0.8 mm', '22 mm x 2 mm'], 'Meters']] },
   { id: 'hinge', tab: 'Hinges', t: 'Hinges', unit: 'Nos', step: 2, brands: ['Hettich', 'Hafele', 'Ebco', 'Ozone', 'Godrej'], opts: [{ k: 'fin', l: 'Finish', v: ['SS', 'Brass', 'Antique', 'MS'], d: '' }],
     rows: [['Butt Hinge', 'വിജാഗിരി', ['3"', '4"', '5"']], ['Concealed Hinge (Soft Close)', 'സോഫ്റ്റ് ക്ലോസ് ഹിഞ്ച്', ['Full overlay', 'Half overlay', 'Inset']], ['Concealed Hinge (Normal)', 'ഓട്ടോ ഹിഞ്ച്', ['Full overlay', 'Half overlay', 'Inset']], ['Piano Hinge', 'പിയാനോ ഹിഞ്ച്', N]] },
   { id: 'chan', tab: 'Channels', t: 'Drawer Channels', unit: 'Pairs', step: 1, brands: ['Hettich', 'Hafele', 'Ebco', 'Ozone', 'Godrej'],
     rows: [['Telescopic Channel', 'ടെലിസ്കോപ്പിക് ചാനൽ', ['10"', '12"', '14"', '16"', '18"', '20"', '22"', '24"']], ['Telescopic Channel (Soft Close)', 'സോഫ്റ്റ് ക്ലോസ് ചാനൽ', ['12"', '14"', '16"', '18"', '20"', '22"']]] },
   { id: 'hand', tab: 'Handles', t: 'Handles & Knobs', unit: 'Nos', step: 1, brands: ['Hettich', 'Hafele', 'Ebco', 'Ozone', 'Dorset', 'Godrej'], opts: [{ k: 'fin', l: 'Finish', v: ['SS', 'Brass', 'Antique', 'Black', 'Chrome'], d: '' }],
     rows: [['Cabinet Handle', 'ഹാൻഡിൽ', ['4"', '6"', '8"', '10"', '12"']], ['Cabinet Knob', 'നോബ്', N], ['Door Pull Handle', 'ഡോർ ഹാൻഡിൽ', ['8"', '10"', '12"']], ['Mortise Handle Set', 'മോർട്ടൈസ് ഹാൻഡിൽ സെറ്റ്', N, 'Set']] },
   { id: 'lock', tab: 'Locks', t: 'Locks & Bolts', unit: 'Nos', step: 1, brands: ['Godrej', 'Europa', 'Yale', 'Dorset', 'Harrison', 'Link'], opts: [{ k: 'fin', l: 'Finish', v: ['SS', 'Brass', 'Antique', 'MS', 'Aluminium'], d: '' }],
     rows: [['Tower Bolt', 'ടവർ ബോൾട്ട്', ['4"', '6"', '8"', '10"', '12"']], ['Aldrop', 'ആൽഡ്രോപ്പ്', ['8"', '10"', '12"']], ['Mortise Lock', 'മോർട്ടൈസ് ലോക്ക്', N], ['Night Latch', 'നൈറ്റ് ലാച്ച്', N], ['Cupboard Lock', 'അലമാര ലോക്ക്', N], ['Door Closer', 'ഡോർ ക്ലോസർ', N], ['Door Stopper', 'ഡോർ സ്റ്റോപ്പർ', N], ['Magnetic Door Catcher', 'മാഗ്നറ്റ് ക്യാച്ചർ', N], ['Door Eye Viewer', 'ഡോർ ഐ', N]] },
   { id: 'wfix', tab: 'Screws & glue', t: 'Screws & Glue', unit: 'Packet', step: 1, brands: ['Fevicol', 'Jivanjor', 'Ebco', 'Hettich'],
     rows: [['Wood Screw (CSK)', 'മരസ്ക്രൂ', ['1/2"', '3/4"', '1"', '1.25"', '1.5"', '2"', '2.5"', '3"']], ['Wood Adhesive (White Glue)', 'ഫെവിക്കോൾ', ['500 g', '1 kg', '5 kg'], 'Nos'], ['Contact Adhesive (Rubber)', 'റബ്ബർ പശ', ['500 ml', '1 L', '5 L'], 'Nos'],
      ['Shelf Support Pin', 'ഷെൽഫ് പിൻ', N, 'Nos'], ['Minifix Set', 'മിനിഫിക്സ്', N, 'Set'], ['L Bracket', 'എൽ ബ്രാക്കറ്റ്', N, 'Nos'], ['Hydraulic Lift Pump', 'ഹൈഡ്രോളിക് പമ്പ്', ['80 N', '100 N', '120 N'], 'Nos'], ['Castor Wheel', 'കാസ്റ്റർ വീൽ', N, 'Nos'], ['Wardrobe Hanging Rod', 'വാർഡ്രോബ് റോഡ്', N, 'Nos']] }
  ],
  Finishing: [
   { id: 'paint', tab: 'Paint', t: 'Paint', unit: 'Nos', step: 1, brands: ['Asian Paints', 'Berger', 'Nerolac', 'Dulux', 'Nippon', 'Indigo', 'JSW'], opts: [{ k: 'shade', l: 'Shade name / code', text: true, d: '' }],
     rows: [['Interior Emulsion', 'ഇന്റീരിയർ എമൽഷൻ', ['1 L', '4 L', '10 L', '20 L']], ['Exterior Emulsion', 'എക്സ്റ്റീരിയർ എമൽഷൻ', ['1 L', '4 L', '10 L', '20 L']], ['Enamel Paint', 'ഇനാമൽ പെയിന്റ്', ['500 ml', '1 L', '4 L']]] },
   { id: 'prim', tab: 'Primer & putty', t: 'Primer & Putty', unit: 'Nos', step: 1, brands: ['Asian Paints', 'Berger', 'Nerolac', 'Dulux', 'Nippon', 'Birla White', 'JK'],
     rows: [['Wall Putty', 'വാൾ പുട്ടി', ['5 kg', '20 kg', '40 kg'], 'Bags'], ['Interior Wall Primer', 'ഇന്റീരിയർ പ്രൈമർ', ['1 L', '4 L', '10 L', '20 L']], ['Exterior Wall Primer', 'എക്സ്റ്റീരിയർ പ്രൈമർ', ['1 L', '4 L', '10 L', '20 L']], ['Wood Primer', 'വുഡ് പ്രൈമർ', ['500 ml', '1 L', '4 L']], ['Metal Primer (Red Oxide)', 'റെഡ് ഓക്സൈഡ്', ['500 ml', '1 L', '4 L']]] },
   { id: 'pol', tab: 'Polish', t: 'Polish & Thinner', unit: 'Nos', step: 1, brands: ['Asian Paints', 'Sheenlac', 'MRF', 'ICA', 'Berger'],
     rows: [['Paint Thinner', 'തിന്നർ', ['1 L', '5 L']], ['Turpentine', 'ടർപ്പന്റൈൻ', ['1 L', '5 L']], ['Wood Stain', 'വുഡ് സ്റ്റെയിൻ', ['500 ml', '1 L']], ['Wood Sealer', 'സീലർ', ['1 L', '4 L']], ['Melamine Clear Coat', 'മെലാമിൻ', ['1 L', '4 L']], ['PU Clear Coat', 'പി യു കോട്ട്', ['1 L', '4 L']]] },
   { id: 'ptool', tab: 'Brushes', t: 'Brushes & Rollers', unit: 'Nos', step: 1,
     rows: [['Paint Brush', 'ബ്രഷ്', ['1"', '2"', '3"', '4"', '5"']], ['Paint Roller', 'റോളർ', ['4"', '9"']], ['Paint Roller Refill', 'റോളർ റീഫിൽ', ['4"', '9"']], ['Putty Blade', 'പുട്ടി ബ്ലേഡ്', N], ['Floor Cover Sheet', 'കവർ ഷീറ്റ്', N]] },
   { id: 'tile', tab: 'Tiles', t: 'Tiles', unit: 'Box', step: 1, brands: ['Kajaria', 'Somany', 'Johnson', 'Nitco', 'Simpolo', 'RAK'], opts: [{ k: 'des', l: 'Design / code', text: true, d: '' }],
     rows: [['Floor Tile', 'ഫ്ലോർ ടൈൽ', ['1 x 1 ft', '2 x 2 ft', '4 x 2 ft']], ['Wall Tile', 'വാൾ ടൈൽ', ['10 x 15 in', '12 x 18 in', '12 x 24 in']], ['Parking Tile', 'പാർക്കിംഗ് ടൈൽ', ['12 x 12 in', '16 x 16 in']]] },
   { id: 'tfix', tab: 'Tile fixing', t: 'Tile Fixing', unit: 'Nos', step: 1, brands: ['Roff', 'MYK Laticrete', 'Weber'],
     rows: [['Tile Adhesive', 'ടൈൽ പശ', ['20 kg'], 'Bags'], ['Tile Grout', 'ഗ്രൗട്ട്', ['1 kg']], ['Epoxy Grout', 'എപ്പോക്സി ഗ്രൗട്ട്', ['1 kg', '5 kg']], ['Tile Spacer', 'സ്പേസർ', ['2 mm', '3 mm'], 'Packet']] },
   { id: 'ceil', tab: 'Ceiling', t: 'False Ceiling', unit: 'Nos', step: 1, brands: ['Gyproc', 'USG Boral', 'Everest'],
     rows: [['Gypsum Board (6 x 4 ft)', 'ജിപ്സം ബോർഡ്', ['12.5 mm']], ['Calcium Silicate Board', 'കാൽസ്യം സിലിക്കേറ്റ്', ['6 mm', '8 mm']], ['Ceiling Section', 'സീലിംഗ് സെക്ഷൻ', N], ['Intermediate Channel', 'ഇന്റർമീഡിയറ്റ് ചാനൽ', N], ['Perimeter Channel', 'പെരിമീറ്റർ ചാനൽ', N], ['Soffit Cleat', 'സോഫിറ്റ് ക്ലീറ്റ്', N], ['Ceiling Connecting Clip', 'കണക്ടിംഗ് ക്ലിപ്പ്', N],
      ['Gypsum Joint Tape', 'ജോയിന്റ് ടേപ്പ്', N, 'Rolls'], ['Gypsum Joint Compound', 'ജോയിന്റ് കോമ്പൗണ്ട്', N, 'Bags'], ['Drywall Screw', 'ഡ്രൈവാൾ സ്ക്രൂ', ['25 mm', '35 mm'], 'Packet'], ['Grid Ceiling Tile', 'ഗ്രിഡ് ടൈൽ', ['2 x 2 ft']]] }
  ],
  Metal: [
   { id: 'mpipe', tab: 'Pipes', t: 'Metal Pipes', unit: 'Lengths', step: 1, brands: ['Tata Structura', 'Apollo', 'Jindal'], opts: [{ k: 'mat', l: 'Material', v: ['MS', 'GI', 'SS 304', 'SS 202'], d: 'MS' }, { k: 'th', l: 'Thickness', v: ['1.2 mm', '1.6 mm', '2 mm', '2.5 mm', '3 mm'], d: '' }],
     rows: [['Square Pipe', 'സ്ക്വയർ പൈപ്പ്', ['1 x 1"', '1.5 x 1.5"', '2 x 2"', '3 x 3"']], ['Rectangular Pipe', 'റെക്റ്റാംഗുലർ പൈപ്പ്', ['2 x 1"', '3 x 1.5"', '4 x 2"']], ['Round Metal Pipe', 'റൗണ്ട് പൈപ്പ്', ['1"', '1.5"', '2"', '3"']]] },
   { id: 'mang', tab: 'Angles & rods', t: 'Angles, Flats & Rods', unit: 'Kg', step: 5,
     rows: [['MS Angle', 'ആംഗിൾ', ['25 x 25 x 3 mm', '35 x 35 x 5 mm', '40 x 40 x 5 mm', '50 x 50 x 6 mm']], ['MS Flat', 'ഫ്ലാറ്റ്', ['20 x 3 mm', '25 x 5 mm', '40 x 5 mm', '50 x 6 mm']], ['MS Square Rod', 'സ്ക്വയർ റോഡ്', ['10 mm', '12 mm', '16 mm']], ['MS Round Rod', 'റൗണ്ട് റോഡ്', ['10 mm', '12 mm', '16 mm']], ['MS C Channel (ISMC)', 'സി ചാനൽ', ['75 x 40 mm', '100 x 50 mm']]] },
   { id: 'msh', tab: 'Sheets', t: 'Metal Sheets', unit: 'Nos', step: 1, opts: [SHEET],
     rows: [['MS Sheet', 'എം എസ് ഷീറ്റ്', ['1.2 mm', '1.6 mm', '2 mm', '3 mm']], ['MS Chequered Plate', 'ചെക്കേർഡ് പ്ലേറ്റ്', ['5 mm', '6 mm']]] },
   { id: 'weld', tab: 'Welding', t: 'Welding', unit: 'Nos', step: 1, brands: ['Ador', 'ESAB', 'D&H', 'Bosch', 'Norton'],
     rows: [['Welding Electrode', 'വെൽഡിംഗ് റോഡ്', ['2.5 mm', '3.15 mm', '4 mm'], 'Packet'], ['Grinding Wheel', 'ഗ്രൈൻഡിംഗ് വീൽ', ['4"', '5"', '7"']], ['Flap Disc', 'ഫ്ലാപ്പ് ഡിസ്ക്', ['4"', '5"']], ['Chop Saw Wheel', 'ചോപ്പ് സോ വീൽ', ['14"']], ['Welding Hand Gloves', 'വെൽഡിംഗ് ഗ്ലൗസ്', N, 'Pairs'], ['Welding Glass', 'വെൽഡിംഗ് ഗ്ലാസ്', N]] },
   { id: 'alu', tab: 'Aluminium', t: 'Aluminium', unit: 'Lengths', step: 1, brands: ['Jindal', 'Hindalco'], opts: [{ k: 'col', l: 'Colour', v: ['Natural', 'White', 'Black', 'Brown', 'Wood finish'], d: '' }],
     rows: [['Aluminium Sliding Section', 'സ്ലൈഡിംഗ് സെക്ഷൻ', ['2 Track', '3 Track']], ['Aluminium Openable Section', 'ഓപ്പണബിൾ സെക്ഷൻ', N], ['Aluminium Partition Section', 'പാർട്ടീഷൻ സെക്ഷൻ', N], ['Sliding Window Roller', 'റോളർ', N, 'Nos'], ['Sliding Window Lock', 'വിൻഡോ ലോക്ക്', N, 'Nos'], ['Glazing Rubber', 'ഗ്ലേസിംഗ് റബ്ബർ', N, 'Meters'], ['Mosquito Net', 'കൊതുക് വല', N, 'Sq ft']] },
   { id: 'glass', tab: 'Glass', t: 'Glass', unit: 'Sq ft', step: 5, brands: ['Saint-Gobain', 'Modiguard', 'AIS'],
     rows: [['Plain Glass', 'ഗ്ലാസ്', ['4 mm', '5 mm', '6 mm']], ['Toughened Glass', 'ടഫൻഡ് ഗ്ലാസ്', ['8 mm', '10 mm', '12 mm']], ['Frosted Glass', 'ഫ്രോസ്റ്റഡ് ഗ്ലാസ്', ['4 mm', '5 mm']], ['Mirror Glass', 'കണ്ണാടി', ['4 mm', '5 mm']]] },
   { id: 'roof', tab: 'Roofing', t: 'Roofing', unit: 'Nos', step: 1, brands: ['Tata BlueScope', 'JSW', 'Hindalco'], opts: [{ k: 'mat', l: 'Material', v: ['GI', 'Aluminium', 'Colour coated'], d: '' }, { k: 'len', l: 'Sheet length', v: ['8 ft', '10 ft', '12 ft', '14 ft', '16 ft'], d: '' }],
     rows: [['Roofing Sheet', 'റൂഫിംഗ് ഷീറ്റ്', ['0.35 mm', '0.40 mm', '0.45 mm', '0.50 mm']], ['Roofing Ridge', 'റിഡ്ജ്', N], ['Roofing Screw (Self Drilling)', 'റൂഫിംഗ് സ്ക്രൂ', ['1"', '2"', '2.5"'], 'Packet']] }
  ]
 };
})();
