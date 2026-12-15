import { CharacterJourney, CityBlueprint, Point, RegionId, RouteEdge } from './types';

/**
 * High-resolution canon coastlines of the Known World (modeled on The Lands of Ice and Fire)
 * on a 2400 x 1500 world coordinate system.
 * Uses crisp, un-smoothed jagged peninsulas, bays, fjords, and river estuaries.
 */
export const WESTEROS_MAINLAND: Point[] = [
  // === LANDS OF ALWAYS WINTER & FROZEN SHORE (FAR NORTHWEST) ===
  { x: 205, y: 12 },
  { x: 545, y: 12 },
  { x: 592, y: 34 },
  { x: 638, y: 54 },
  { x: 668, y: 88 },
  { x: 652, y: 122 },
  { x: 626, y: 146 },
  { x: 644, y: 168 },
  // Storrold's Point & Hardhome Peninsula
  { x: 668, y: 188 },
  { x: 676, y: 206 },
  { x: 652, y: 218 },
  { x: 626, y: 226 },
  { x: 612, y: 244 },
  // Bay of Seals & Eastwatch-by-the-Sea
  { x: 616, y: 274 },
  { x: 626, y: 292 },
  { x: 646, y: 312 },
  { x: 642, y: 334 },
  { x: 666, y: 356 },
  { x: 694, y: 378 },
  // Karhold & Grey Cliffs
  { x: 716, y: 402 },
  { x: 712, y: 428 },
  { x: 690, y: 446 },
  { x: 666, y: 468 },
  { x: 652, y: 492 },
  { x: 662, y: 518 },
  // Widow's Watch Peninsula
  { x: 682, y: 542 },
  { x: 672, y: 562 },
  { x: 642, y: 568 },
  { x: 618, y: 582 },
  // White Harbor & Mouth of the White Knife
  { x: 590, y: 580 },
  { x: 576, y: 596 },
  // Deep indentation of The Bite
  { x: 556, y: 616 },
  { x: 548, y: 638 },
  { x: 562, y: 658 },
  { x: 586, y: 674 },
  { x: 614, y: 688 },
  // The Fingers (four jagged Vale peninsulas jutting northeast!)
  { x: 642, y: 684 },
  { x: 668, y: 670 },
  { x: 674, y: 680 },
  { x: 654, y: 694 },
  { x: 692, y: 682 },
  { x: 698, y: 692 },
  { x: 672, y: 706 },
  { x: 714, y: 698 },
  { x: 718, y: 710 },
  { x: 688, y: 722 },
  { x: 728, y: 724 },
  { x: 730, y: 738 },
  // Vale East Coast & Runestone
  { x: 718, y: 756 },
  { x: 728, y: 778 },
  { x: 736, y: 804 },
  // Gulltown Bay & Eastern Headland
  { x: 724, y: 828 },
  { x: 702, y: 836 },
  { x: 682, y: 848 },
  // Deep indentation of Bay of Crabs & Mouth of the Trident
  { x: 648, y: 856 },
  { x: 618, y: 854 },
  { x: 626, y: 870 },
  { x: 656, y: 878 },
  // Crackclaw Point (sharp jutting eastern peninsula!)
  { x: 698, y: 876 },
  { x: 738, y: 888 },
  { x: 744, y: 904 },
  { x: 714, y: 914 },
  // Blackwater Bay (Duskendale & King's Landing)
  { x: 678, y: 916 },
  { x: 656, y: 936 },
  { x: 644, y: 954 },
  { x: 652, y: 970 },
  { x: 680, y: 978 },
  // Massey's Hook (sharp southern jaw of Blackwater Bay!)
  { x: 716, y: 974 },
  { x: 740, y: 984 },
  { x: 732, y: 1000 },
  { x: 706, y: 1004 },
  { x: 694, y: 1022 },
  // Shipbreaker Bay & Storm's End
  { x: 704, y: 1044 },
  { x: 726, y: 1068 },
  { x: 722, y: 1094 },
  { x: 712, y: 1114 },
  // Cape Wrath (jutting southeast above Sea of Dorne!)
  { x: 738, y: 1134 },
  { x: 756, y: 1154 },
  { x: 736, y: 1170 },
  { x: 696, y: 1174 },
  // Sea of Dorne (deep gulf between Stormlands & Dorne)
  { x: 652, y: 1184 },
  { x: 616, y: 1198 },
  { x: 604, y: 1218 },
  { x: 626, y: 1236 },
  { x: 668, y: 1244 },
  { x: 712, y: 1246 },
  { x: 748, y: 1256 },
  // Broken Arm of Dorne & Sunspear
  { x: 782, y: 1274 },
  { x: 794, y: 1290 },
  { x: 766, y: 1308 },
  { x: 740, y: 1304 },
  { x: 718, y: 1326 },
  // Southern Coast of Dorne
  { x: 668, y: 1334 },
  { x: 616, y: 1344 },
  { x: 562, y: 1342 },
  { x: 514, y: 1334 },
  { x: 472, y: 1312 },
  // Starfall & Western Dorne
  { x: 440, y: 1282 },
  { x: 416, y: 1264 },
  { x: 392, y: 1258 },
  // Redwyne Straits & Deep Whispering Sound up to Oldtown
  { x: 372, y: 1272 },
  { x: 356, y: 1266 },
  { x: 368, y: 1232 },
  { x: 364, y: 1214 },
  { x: 348, y: 1234 },
  { x: 332, y: 1244 },
  // Southwest Reach Cape
  { x: 324, y: 1212 },
  { x: 344, y: 1176 },
  { x: 366, y: 1144 },
  // Mouth of the Mander (Shield Islands Bay)
  { x: 376, y: 1118 },
  { x: 358, y: 1094 },
  { x: 346, y: 1062 },
  { x: 356, y: 1034 },
  // Crakehall & Westerlands West Coast
  { x: 354, y: 996 },
  { x: 368, y: 966 },
  { x: 374, y: 940 },
  // Casterly Rock Promontory
  { x: 354, y: 916 },
  { x: 358, y: 892 },
  { x: 368, y: 866 },
  // The Crag & Northern Westerlands
  { x: 366, y: 838 },
  { x: 386, y: 818 },
  { x: 416, y: 806 },
  // Ironman's Bay & Seagard
  { x: 432, y: 782 },
  { x: 436, y: 750 },
  { x: 438, y: 720 },
  // Saltspear Inlet (deep narrow notch into The Neck!)
  { x: 454, y: 694 },
  { x: 462, y: 668 },
  { x: 444, y: 656 },
  { x: 418, y: 672 },
  // Flint's Finger & Cape Kraken Hooked Peninsula!
  { x: 388, y: 694 },
  { x: 352, y: 696 },
  { x: 332, y: 676 },
  { x: 348, y: 650 },
  { x: 384, y: 642 },
  // Blazewater Bay
  { x: 404, y: 618 },
  { x: 386, y: 594 },
  // Barrowlands & Stony Shore
  { x: 368, y: 562 },
  { x: 344, y: 534 },
  { x: 326, y: 506 },
  { x: 344, y: 472 },
  { x: 362, y: 446 },
  // Sea Dragon Point (iconic NW jagged dragon snout!)
  { x: 328, y: 416 },
  { x: 306, y: 382 },
  { x: 324, y: 368 },
  { x: 362, y: 388 },
  { x: 392, y: 394 },
  // Deep Bay of Ice (around Bear Island)
  { x: 416, y: 372 },
  { x: 424, y: 334 },
  { x: 414, y: 294 },
  { x: 396, y: 266 },
  // Frozen Shore jutting far northwest
  { x: 356, y: 254 },
  { x: 316, y: 234 },
  { x: 282, y: 204 },
  { x: 262, y: 162 },
  { x: 244, y: 112 },
  { x: 218, y: 62 },
];

export const ESSOS_MAINLAND: Point[] = [
  // === BRAAVOS LAGOON PENINSULA (NORTHWEST ESSOS) ===
  { x: 938, y: 668 },
  { x: 952, y: 636 },
  { x: 974, y: 628 },
  { x: 988, y: 648 },
  // The Axe Peninsula
  { x: 1004, y: 624 },
  { x: 1028, y: 614 },
  { x: 1044, y: 636 },
  { x: 1066, y: 658 },
  // Lorath Bay & Northern Shivering Sea Coast
  { x: 1094, y: 666 },
  { x: 1134, y: 654 },
  { x: 1178, y: 672 },
  { x: 1228, y: 676 },
  { x: 1278, y: 652 },
  { x: 1326, y: 632 },
  { x: 1378, y: 644 },
  { x: 1434, y: 626 },
  { x: 1492, y: 612 },
  { x: 1554, y: 636 },
  { x: 1612, y: 648 },
  // Sarnor & Bay of Tusks (opposite Ib)
  { x: 1664, y: 624 },
  { x: 1712, y: 592 },
  { x: 1766, y: 608 },
  { x: 1824, y: 598 },
  { x: 1882, y: 576 },
  { x: 1946, y: 598 },
  { x: 2014, y: 616 },
  { x: 2088, y: 596 },
  // Northern Bone Mountains / Thousand Islands Coast
  { x: 2166, y: 568 },
  { x: 2248, y: 554 },
  { x: 2375, y: 538 },
  // Far Eastern Edge (Yi Ti & Shadow Lands)
  { x: 2375, y: 1396 },
  { x: 2324, y: 1368 },
  { x: 2292, y: 1344 },
  { x: 2266, y: 1304 },
  { x: 2234, y: 1264 },
  { x: 2196, y: 1272 },
  // Qarth & The Jade Gates Strait!
  { x: 2158, y: 1296 },
  { x: 2124, y: 1304 },
  { x: 2096, y: 1286 },
  { x: 2064, y: 1318 },
  { x: 2016, y: 1332 },
  // Red Waste & Ghiscar Southern Coast
  { x: 1962, y: 1324 },
  { x: 1906, y: 1346 },
  { x: 1854, y: 1334 },
  { x: 1812, y: 1304 },
  { x: 1784, y: 1284 },
  // === SLAVER'S BAY (DEEP HORSESHOE BAY!) ===
  { x: 1762, y: 1244 },
  { x: 1756, y: 1196 },
  { x: 1758, y: 1146 },
  { x: 1774, y: 1106 },
  { x: 1742, y: 1084 },
  { x: 1704, y: 1094 },
  { x: 1682, y: 1134 },
  { x: 1666, y: 1184 },
  { x: 1648, y: 1218 },
  // Gulf of Grief & Mantarys Peninsula
  { x: 1618, y: 1212 },
  { x: 1592, y: 1182 },
  { x: 1554, y: 1158 },
  // Shattered Northern Rim of the Smoking Sea (Valyria!)
  { x: 1516, y: 1164 },
  { x: 1478, y: 1186 },
  { x: 1456, y: 1222 },
  { x: 1428, y: 1248 },
  { x: 1408, y: 1218 },
  { x: 1384, y: 1192 },
  { x: 1346, y: 1198 },
  // Volantis & Wide Mouth of the Rhoyne
  { x: 1296, y: 1194 },
  { x: 1272, y: 1212 },
  { x: 1254, y: 1192 },
  { x: 1216, y: 1206 },
  // Orange Shore & Disputed Lands Southern Coast (near Lys)
  { x: 1164, y: 1222 },
  { x: 1108, y: 1214 },
  { x: 1054, y: 1218 },
  { x: 1018, y: 1204 },
  // Sea of Myrth (deep bay indenting east to Myr!)
  { x: 992, y: 1172 },
  { x: 1014, y: 1142 },
  { x: 1044, y: 1114 },
  { x: 1016, y: 1094 },
  { x: 974, y: 1096 },
  // Tyrosh Headland & Flatlands Coast
  { x: 944, y: 1076 },
  { x: 938, y: 1034 },
  { x: 952, y: 988 },
  // Bay of Pentos (deep crescent bay!)
  { x: 974, y: 956 },
  { x: 986, y: 922 },
  { x: 972, y: 888 },
  // Andalos Coast curving north toward Braavos
  { x: 946, y: 856 },
  { x: 932, y: 814 },
  { x: 924, y: 768 },
  { x: 934, y: 722 },
];

export const ISLANDS: { name: string; points: Point[]; region: RegionId }[] = [
  // Northern Isles
  {
    name: 'Skagos',
    region: 'the-north',
    points: [
      { x: 678, y: 294 },
      { x: 706, y: 282 },
      { x: 726, y: 298 },
      { x: 722, y: 318 },
      { x: 694, y: 324 },
      { x: 674, y: 312 },
    ],
  },
  {
    name: 'Skane',
    region: 'the-north',
    points: [
      { x: 676, y: 266 },
      { x: 694, y: 268 },
      { x: 692, y: 280 },
      { x: 674, y: 278 },
    ],
  },
  {
    name: 'Bear Island',
    region: 'the-north',
    points: [
      { x: 378, y: 312 },
      { x: 398, y: 314 },
      { x: 404, y: 334 },
      { x: 390, y: 344 },
      { x: 374, y: 332 },
    ],
  },
  // Iron Islands Archipelago (Great Wyk, Old Wyk, Harlaw, Orkmont, Pyke)
  {
    name: 'Great Wyk',
    region: 'iron-islands',
    points: [
      { x: 300, y: 746 },
      { x: 324, y: 742 },
      { x: 332, y: 760 },
      { x: 318, y: 774 },
      { x: 296, y: 764 },
    ],
  },
  {
    name: 'Old Wyk',
    region: 'iron-islands',
    points: [
      { x: 326, y: 726 },
      { x: 344, y: 726 },
      { x: 342, y: 740 },
      { x: 324, y: 738 },
    ],
  },
  {
    name: 'Harlaw',
    region: 'iron-islands',
    points: [
      { x: 356, y: 734 },
      { x: 378, y: 736 },
      { x: 376, y: 756 },
      { x: 354, y: 752 },
    ],
  },
  {
    name: 'Pyke',
    region: 'iron-islands',
    points: [
      { x: 346, y: 772 },
      { x: 368, y: 774 },
      { x: 366, y: 792 },
      { x: 346, y: 790 },
    ],
  },
  // Fair Isle
  {
    name: 'Fair Isle',
    region: 'westerlands',
    points: [
      { x: 332, y: 842 },
      { x: 344, y: 844 },
      { x: 342, y: 870 },
      { x: 330, y: 866 },
    ],
  },
  // The Three Sisters (in The Bite)
  {
    name: 'Sweetsister',
    region: 'vale',
    points: [
      { x: 616, y: 650 },
      { x: 632, y: 648 },
      { x: 634, y: 660 },
      { x: 618, y: 660 },
    ],
  },
  {
    name: 'Longsister',
    region: 'vale',
    points: [
      { x: 640, y: 644 },
      { x: 658, y: 644 },
      { x: 656, y: 656 },
      { x: 640, y: 656 },
    ],
  },
  {
    name: 'Littlesister',
    region: 'vale',
    points: [
      { x: 664, y: 652 },
      { x: 676, y: 652 },
      { x: 674, y: 662 },
      { x: 662, y: 662 },
    ],
  },
  // Blackwater Bay Isles (Driftmark & Dragonstone)
  {
    name: 'Driftmark',
    region: 'crownlands',
    points: [
      { x: 706, y: 940 },
      { x: 730, y: 938 },
      { x: 732, y: 958 },
      { x: 710, y: 960 },
    ],
  },
  {
    name: 'Dragonstone',
    region: 'crownlands',
    points: [
      { x: 744, y: 926 },
      { x: 762, y: 926 },
      { x: 764, y: 944 },
      { x: 746, y: 944 },
    ],
  },
  // Tarth (Sapphire Isle)
  {
    name: 'Tarth',
    region: 'stormlands',
    points: [
      { x: 750, y: 1036 },
      { x: 774, y: 1042 },
      { x: 778, y: 1068 },
      { x: 760, y: 1076 },
      { x: 746, y: 1058 },
    ],
  },
  // Estermont
  {
    name: 'Estermont',
    region: 'stormlands',
    points: [
      { x: 752, y: 1114 },
      { x: 770, y: 1116 },
      { x: 768, y: 1134 },
      { x: 750, y: 1130 },
    ],
  },
  // Shield Islands (off the mouth of the Mander)
  {
    name: 'Shield Islands',
    region: 'reach',
    points: [
      { x: 332, y: 1096 },
      { x: 346, y: 1096 },
      { x: 344, y: 1112 },
      { x: 330, y: 1110 },
    ],
  },
  // The Arbor (teardrop island south of Redwyne Straits)
  {
    name: 'The Arbor',
    region: 'reach',
    points: [
      { x: 316, y: 1278 },
      { x: 346, y: 1280 },
      { x: 354, y: 1302 },
      { x: 332, y: 1322 },
      { x: 306, y: 1308 },
    ],
  },
  // Stepstones Archipelago (chain bridging Broken Arm of Dorne to Tyrosh)
  {
    name: 'Bloodstone',
    region: 'dorne',
    points: [
      { x: 814, y: 1246 },
      { x: 830, y: 1244 },
      { x: 828, y: 1258 },
      { x: 812, y: 1258 },
    ],
  },
  {
    name: 'Grey Gallows',
    region: 'dorne',
    points: [
      { x: 842, y: 1226 },
      { x: 858, y: 1228 },
      { x: 854, y: 1242 },
      { x: 840, y: 1240 },
    ],
  },
  {
    name: 'Sunstone',
    region: 'essos',
    points: [
      { x: 854, y: 1262 },
      { x: 874, y: 1260 },
      { x: 872, y: 1276 },
      { x: 852, y: 1274 },
    ],
  },
  {
    name: 'Wreckstone',
    region: 'essos',
    points: [
      { x: 882, y: 1204 },
      { x: 896, y: 1206 },
      { x: 894, y: 1220 },
      { x: 880, y: 1218 },
    ],
  },
  {
    name: 'Last Refuge',
    region: 'essos',
    points: [
      { x: 892, y: 1242 },
      { x: 910, y: 1240 },
      { x: 908, y: 1256 },
      { x: 890, y: 1254 },
    ],
  },
  // Free City Isles (Tyrosh, Lys, Lorath Isles)
  {
    name: 'Tyrosh',
    region: 'essos',
    points: [
      { x: 912, y: 1134 },
      { x: 932, y: 1136 },
      { x: 930, y: 1154 },
      { x: 910, y: 1152 },
    ],
  },
  {
    name: 'Lys',
    region: 'essos',
    points: [
      { x: 982, y: 1234 },
      { x: 1006, y: 1236 },
      { x: 1004, y: 1258 },
      { x: 980, y: 1256 },
    ],
  },
  {
    name: 'Lorath Isles',
    region: 'essos',
    points: [
      { x: 1094, y: 636 },
      { x: 1120, y: 634 },
      { x: 1122, y: 650 },
      { x: 1096, y: 652 },
    ],
  },
  // Shattered Valyrian Peninsula Archipelago (Smoking Sea!)
  {
    name: 'Valyria West Claw',
    region: 'essos',
    points: [
      { x: 1418, y: 1262 },
      { x: 1456, y: 1254 },
      { x: 1468, y: 1288 },
      { x: 1446, y: 1334 },
      { x: 1414, y: 1316 },
    ],
  },
  {
    name: 'Old Valyria Core',
    region: 'essos',
    points: [
      { x: 1476, y: 1278 },
      { x: 1528, y: 1272 },
      { x: 1546, y: 1316 },
      { x: 1516, y: 1348 },
      { x: 1474, y: 1326 },
    ],
  },
  {
    name: 'Oros & Tyria',
    region: 'essos',
    points: [
      { x: 1556, y: 1246 },
      { x: 1598, y: 1256 },
      { x: 1608, y: 1296 },
      { x: 1574, y: 1324 },
      { x: 1554, y: 1294 },
    ],
  },
  {
    name: 'Elyria',
    region: 'essos',
    points: [
      { x: 1598, y: 1218 },
      { x: 1626, y: 1220 },
      { x: 1624, y: 1242 },
      { x: 1596, y: 1238 },
    ],
  },
  // Isle of Cedars (mouth of Slaver's Bay) & New Ghis
  {
    name: 'Isle of Cedars',
    region: 'essos',
    points: [
      { x: 1670, y: 1252 },
      { x: 1712, y: 1248 },
      { x: 1720, y: 1288 },
      { x: 1684, y: 1296 },
      { x: 1664, y: 1274 },
    ],
  },
  {
    name: 'New Ghis',
    region: 'essos',
    points: [
      { x: 1736, y: 1304 },
      { x: 1764, y: 1302 },
      { x: 1766, y: 1326 },
      { x: 1738, y: 1324 },
    ],
  },
  // Great Moraq (south of Qarth & Jade Gates)
  {
    name: 'Great Moraq',
    region: 'essos',
    points: [
      { x: 2124, y: 1344 },
      { x: 2210, y: 1338 },
      { x: 2236, y: 1378 },
      { x: 2178, y: 1404 },
      { x: 2116, y: 1384 },
    ],
  },
  // Ib (Ibben) in the Shivering Sea
  {
    name: 'Ib (Ibben)',
    region: 'essos',
    points: [
      { x: 1744, y: 468 },
      { x: 1836, y: 454 },
      { x: 1882, y: 484 },
      { x: 1854, y: 522 },
      { x: 1782, y: 526 },
      { x: 1734, y: 498 },
    ],
  },
  // Summer Isles (southern horizon south of Westeros)
  {
    name: 'Summer Isles West',
    region: 'dorne',
    points: [
      { x: 468, y: 1446 },
      { x: 522, y: 1438 },
      { x: 534, y: 1468 },
      { x: 484, y: 1482 },
    ],
  },
  {
    name: 'Summer Isles East',
    region: 'dorne',
    points: [
      { x: 552, y: 1442 },
      { x: 608, y: 1446 },
      { x: 616, y: 1478 },
      { x: 560, y: 1484 },
    ],
  },
  // Naath, Basilisk Isles & Sothoryos Northern Coast
  {
    name: 'Naath',
    region: 'essos',
    points: [
      { x: 1528, y: 1410 },
      { x: 1554, y: 1408 },
      { x: 1556, y: 1428 },
      { x: 1530, y: 1428 },
    ],
  },
  {
    name: 'Sothoryos (Northern Shore)',
    region: 'essos',
    points: [
      { x: 1560, y: 1448 },
      { x: 1684, y: 1426 },
      { x: 1812, y: 1440 },
      { x: 1948, y: 1432 },
      { x: 2010, y: 1500 },
      { x: 1495, y: 1500 },
    ],
  },
];

// Political territory overlays (clipped cleanly inside landmass contours during rendering)
export const KINGDOM_REGIONS: {
  id: RegionId;
  name: string;
  house: string;
  color: string;
  labelPos: Point;
  polygon: Point[];
}[] = [
  {
    id: 'beyond-the-wall',
    name: 'BEYOND THE WALL',
    house: 'Free Folk',
    color: 'rgba(148, 163, 184, 0.34)',
    labelPos: { x: 486, y: 152 },
    polygon: [
      { x: 190, y: 8 },
      { x: 700, y: 8 },
      { x: 670, y: 278 },
      { x: 350, y: 270 },
    ],
  },
  {
    id: 'the-north',
    name: 'THE NORTH',
    house: 'House Stark',
    color: 'rgba(71, 85, 105, 0.28)',
    labelPos: { x: 504, y: 522 },
    polygon: [
      { x: 290, y: 270 },
      { x: 745, y: 278 },
      { x: 715, y: 630 },
      { x: 562, y: 676 },
      { x: 430, y: 696 },
      { x: 315, y: 705 },
    ],
  },
  {
    id: 'iron-islands',
    name: 'IRON ISLANDS',
    house: 'House Greyjoy',
    color: 'rgba(51, 65, 85, 0.38)',
    labelPos: { x: 332, y: 714 },
    polygon: [
      { x: 280, y: 715 },
      { x: 396, y: 715 },
      { x: 396, y: 810 },
      { x: 280, y: 810 },
    ],
  },
  {
    id: 'riverlands',
    name: 'THE RIVERLANDS',
    house: 'House Tully',
    color: 'rgba(37, 99, 235, 0.24)',
    labelPos: { x: 518, y: 786 },
    polygon: [
      { x: 422, y: 692 },
      { x: 582, y: 682 },
      { x: 604, y: 840 },
      { x: 590, y: 924 },
      { x: 468, y: 916 },
      { x: 422, y: 822 },
    ],
  },
  {
    id: 'vale',
    name: 'THE VALE',
    house: 'House Arryn',
    color: 'rgba(14, 165, 233, 0.26)',
    labelPos: { x: 662, y: 742 },
    polygon: [
      { x: 582, y: 635 },
      { x: 755, y: 645 },
      { x: 755, y: 866 },
      { x: 602, y: 856 },
    ],
  },
  {
    id: 'westerlands',
    name: 'THE WESTERLANDS',
    house: 'House Lannister',
    color: 'rgba(220, 38, 38, 0.26)',
    labelPos: { x: 428, y: 896 },
    polygon: [
      { x: 325, y: 810 },
      { x: 472, y: 824 },
      { x: 492, y: 1012 },
      { x: 325, y: 1022 },
    ],
  },
  {
    id: 'crownlands',
    name: 'CROWNLANDS',
    house: 'Royal Demesne',
    color: 'rgba(153, 27, 27, 0.28)',
    labelPos: { x: 652, y: 920 },
    polygon: [
      { x: 586, y: 862 },
      { x: 778, y: 868 },
      { x: 778, y: 1018 },
      { x: 582, y: 1014 },
    ],
  },
  {
    id: 'reach',
    name: 'THE REACH',
    house: 'House Tyrell',
    color: 'rgba(22, 163, 74, 0.25)',
    labelPos: { x: 468, y: 1072 },
    polygon: [
      { x: 295, y: 1016 },
      { x: 582, y: 1014 },
      { x: 590, y: 1138 },
      { x: 486, y: 1212 },
      { x: 386, y: 1270 },
      { x: 295, y: 1335 },
    ],
  },
  {
    id: 'stormlands',
    name: 'STORMLANDS',
    house: 'House Baratheon',
    color: 'rgba(217, 119, 6, 0.28)',
    labelPos: { x: 656, y: 1084 },
    polygon: [
      { x: 582, y: 1014 },
      { x: 790, y: 1016 },
      { x: 790, y: 1188 },
      { x: 526, y: 1188 },
    ],
  },
  {
    id: 'dorne',
    name: 'DORNE',
    house: 'House Martell',
    color: 'rgba(234, 88, 12, 0.28)',
    labelPos: { x: 604, y: 1296 },
    polygon: [
      { x: 405, y: 1212 },
      { x: 810, y: 1192 },
      { x: 810, y: 1365 },
      { x: 405, y: 1365 },
    ],
  },
  {
    id: 'essos',
    name: 'ESSOS · FREE CITIES & EAST',
    house: 'Free Cities / Dothraki / Ghiscar',
    color: 'rgba(13, 148, 136, 0.16)',
    labelPos: { x: 1475, y: 940 },
    polygon: [
      { x: 900, y: 520 },
      { x: 2390, y: 520 },
      { x: 2390, y: 1410 },
      { x: 900, y: 1410 },
    ],
  },
];

// Organic, multi-vertex natural biome polygons (never blobby ovals!)
export const FORESTS: { name: string; points: Point[] }[] = [
  {
    name: 'Haunted Forest',
    points: [
      { x: 452, y: 138 },
      { x: 504, y: 124 },
      { x: 568, y: 136 },
      { x: 608, y: 164 },
      { x: 616, y: 214 },
      { x: 594, y: 256 },
      { x: 534, y: 262 },
      { x: 468, y: 254 },
      { x: 444, y: 212 },
    ],
  },
  {
    name: 'Wolfswood',
    points: [
      { x: 374, y: 392 },
      { x: 422, y: 374 },
      { x: 466, y: 386 },
      { x: 486, y: 416 },
      { x: 478, y: 462 },
      { x: 448, y: 478 },
      { x: 406, y: 472 },
      { x: 372, y: 446 },
    ],
  },
  {
    name: 'Kingswood',
    points: [
      { x: 626, y: 988 },
      { x: 676, y: 992 },
      { x: 702, y: 1018 },
      { x: 688, y: 1054 },
      { x: 644, y: 1060 },
      { x: 612, y: 1034 },
    ],
  },
  {
    name: 'Rainwood',
    points: [
      { x: 682, y: 1106 },
      { x: 720, y: 1118 },
      { x: 744, y: 1148 },
      { x: 722, y: 1168 },
      { x: 676, y: 1164 },
      { x: 664, y: 1134 },
    ],
  },
  {
    name: 'Forest of Qohor',
    points: [
      { x: 1264, y: 734 },
      { x: 1334, y: 716 },
      { x: 1412, y: 728 },
      { x: 1462, y: 764 },
      { x: 1474, y: 826 },
      { x: 1446, y: 888 },
      { x: 1384, y: 914 },
      { x: 1312, y: 904 },
      { x: 1272, y: 856 },
      { x: 1252, y: 786 },
    ],
  },
];

export const DESERTS: { name: string; points: Point[] }[] = [
  {
    name: 'Sands of Dorne',
    points: [
      { x: 486, y: 1244 },
      { x: 562, y: 1236 },
      { x: 648, y: 1252 },
      { x: 726, y: 1266 },
      { x: 734, y: 1312 },
      { x: 666, y: 1330 },
      { x: 568, y: 1334 },
      { x: 492, y: 1312 },
    ],
  },
  {
    name: 'The Red Waste',
    points: [
      { x: 1844, y: 1116 },
      { x: 1938, y: 1094 },
      { x: 2056, y: 1112 },
      { x: 2144, y: 1156 },
      { x: 2152, y: 1254 },
      { x: 2096, y: 1296 },
      { x: 1986, y: 1318 },
      { x: 1874, y: 1326 },
      { x: 1828, y: 1254 },
    ],
  },
];

export const MARSHES: { name: string; points: Point[] }[] = [
  {
    name: 'The Neck',
    points: [
      { x: 454, y: 630 },
      { x: 534, y: 632 },
      { x: 546, y: 664 },
      { x: 528, y: 702 },
      { x: 472, y: 708 },
      { x: 444, y: 678 },
    ],
  },
];

export const MOUNTAIN_RANGES: { name: string; peaks: Point[] }[] = [
  {
    name: 'Frostfangs',
    peaks: [
      { x: 432, y: 116 },
      { x: 414, y: 134 },
      { x: 392, y: 148 },
      { x: 368, y: 162 },
      { x: 386, y: 178 },
      { x: 356, y: 188 },
      { x: 404, y: 202 },
      { x: 374, y: 216 },
      { x: 396, y: 234 },
      { x: 416, y: 248 },
      { x: 368, y: 244 },
    ],
  },
  {
    name: 'Northern Hills',
    peaks: [
      { x: 442, y: 332 },
      { x: 462, y: 344 },
      { x: 484, y: 336 },
      { x: 548, y: 352 },
    ],
  },
  {
    name: 'Mountains of the Moon',
    peaks: [
      { x: 594, y: 724 },
      { x: 616, y: 734 },
      { x: 642, y: 726 },
      { x: 668, y: 736 },
      { x: 604, y: 756 },
      { x: 628, y: 762 },
      { x: 664, y: 764 },
      { x: 684, y: 756 },
      { x: 618, y: 798 },
      { x: 644, y: 806 },
      { x: 670, y: 808 },
      { x: 632, y: 826 },
    ],
  },
  {
    name: 'Westerlands Hills',
    peaks: [
      { x: 406, y: 866 },
      { x: 426, y: 882 },
      { x: 412, y: 906 },
      { x: 438, y: 924 },
      { x: 406, y: 954 },
      { x: 428, y: 974 },
    ],
  },
  {
    name: 'Red Mountains',
    peaks: [
      { x: 452, y: 1214 },
      { x: 474, y: 1206 },
      { x: 498, y: 1216 },
      { x: 522, y: 1202 },
      { x: 546, y: 1196 },
      { x: 570, y: 1204 },
      { x: 592, y: 1198 },
      { x: 512, y: 1226 },
      { x: 556, y: 1222 },
    ],
  },
  {
    name: 'Mother of Mountains',
    peaks: [
      { x: 1756, y: 724 },
      { x: 1782, y: 714 },
      { x: 1808, y: 722 },
      { x: 1834, y: 734 },
      { x: 1796, y: 736 },
    ],
  },
  {
    name: 'Bone Mountains',
    peaks: [
      { x: 2148, y: 642 },
      { x: 2178, y: 668 },
      { x: 2158, y: 702 },
      { x: 2192, y: 734 },
      { x: 2166, y: 774 },
      { x: 2202, y: 806 },
      { x: 2174, y: 846 },
      { x: 2208, y: 882 },
      { x: 2182, y: 924 },
      { x: 2216, y: 962 },
      { x: 2188, y: 1004 },
      { x: 2218, y: 1044 },
      { x: 2192, y: 1086 },
      { x: 2220, y: 1126 },
      { x: 2184, y: 1164 },
      { x: 2208, y: 1202 },
    ],
  },
  {
    name: 'Painted Mountains',
    peaks: [
      { x: 1554, y: 1018 },
      { x: 1582, y: 1006 },
      { x: 1608, y: 1028 },
      { x: 1638, y: 1016 },
      { x: 1666, y: 1038 },
      { x: 1694, y: 1028 },
      { x: 1718, y: 1048 },
      { x: 1624, y: 1046 },
    ],
  },
];

export const RIVERS: { name: string; points: Point[] }[] = [
  // White Knife (from Long Lake down to White Harbor)
  {
    name: 'White Knife',
    points: [
      { x: 536, y: 398 },
      { x: 544, y: 452 },
      { x: 560, y: 502 },
      { x: 576, y: 546 },
      { x: 582, y: 584 },
    ],
  },
  // Weeping Water (past Dreadfort)
  {
    name: 'Weeping Water',
    points: [
      { x: 582, y: 434 },
      { x: 618, y: 444 },
      { x: 658, y: 454 },
      { x: 682, y: 456 },
    ],
  },
  // Last River
  {
    name: 'Last River',
    points: [
      { x: 562, y: 316 },
      { x: 590, y: 350 },
      { x: 642, y: 376 },
      { x: 688, y: 386 },
    ],
  },
  // The Trident — Green Fork
  {
    name: 'Green Fork (Trident)',
    points: [
      { x: 492, y: 690 },
      { x: 486, y: 728 },
      { x: 508, y: 768 },
      { x: 534, y: 794 },
      { x: 556, y: 814 },
    ],
  },
  // The Trident — Blue Fork
  {
    name: 'Blue Fork (Trident)',
    points: [
      { x: 458, y: 756 },
      { x: 494, y: 786 },
      { x: 530, y: 804 },
      { x: 556, y: 814 },
    ],
  },
  // The Trident — Red Fork + United Trident to Bay of Crabs
  {
    name: 'Red Fork (Trident)',
    points: [
      { x: 416, y: 868 },
      { x: 446, y: 846 },
      { x: 474, y: 824 },
      { x: 518, y: 828 },
      { x: 556, y: 814 },
      { x: 590, y: 838 },
      { x: 626, y: 856 },
    ],
  },
  // Blackwater Rush
  {
    name: 'Blackwater Rush',
    points: [
      { x: 478, y: 952 },
      { x: 534, y: 954 },
      { x: 586, y: 966 },
      { x: 646, y: 960 },
    ],
  },
  // The Mander (longest river in Westeros, from Bitterbridge through Highgarden to Shield Islands)
  {
    name: 'The Mander',
    points: [
      { x: 576, y: 1006 },
      { x: 552, y: 1022 },
      { x: 496, y: 1064 },
      { x: 442, y: 1106 },
      { x: 396, y: 1118 },
      { x: 366, y: 1114 },
    ],
  },
  // Honeywine River (into Oldtown)
  {
    name: 'Honeywine',
    points: [
      { x: 416, y: 1188 },
      { x: 392, y: 1202 },
      { x: 366, y: 1218 },
    ],
  },
  // Torentine (past Starfall)
  {
    name: 'Torentine',
    points: [
      { x: 474, y: 1230 },
      { x: 458, y: 1252 },
      { x: 444, y: 1272 },
    ],
  },
  // Greenblood (Dorne)
  {
    name: 'Greenblood',
    points: [
      { x: 574, y: 1274 },
      { x: 652, y: 1286 },
      { x: 744, y: 1296 },
    ],
  },
  // The Rhoyne (Essos great river + tributaries!)
  {
    name: 'The Rhoyne',
    points: [
      { x: 1068, y: 742 },
      { x: 1138, y: 794 },
      { x: 1196, y: 874 },
      { x: 1236, y: 958 },
      { x: 1268, y: 1064 },
      { x: 1266, y: 1192 },
    ],
  },
  {
    name: 'Noyne (Rhoyne Fork)',
    points: [
      { x: 1148, y: 804 },
      { x: 1196, y: 874 },
    ],
  },
  {
    name: 'Darkwash (Rhoyne Fork)',
    points: [
      { x: 1308, y: 842 },
      { x: 1272, y: 904 },
      { x: 1236, y: 958 },
    ],
  },
  // Skahazadhan (into Meereen)
  {
    name: 'Skahazadhan',
    points: [
      { x: 1948, y: 1018 },
      { x: 1868, y: 1064 },
      { x: 1778, y: 1102 },
    ],
  },
];

export const GODS_EYE_LAKE: Point[] = [
  { x: 538, y: 874 },
  { x: 562, y: 874 },
  { x: 572, y: 896 },
  { x: 554, y: 916 },
  { x: 532, y: 898 },
];

export const LONG_LAKE: Point[] = [
  { x: 526, y: 382 },
  { x: 544, y: 382 },
  { x: 548, y: 408 },
  { x: 532, y: 416 },
  { x: 522, y: 398 },
];

export const THE_WALL_PATH: Point[] = [
  { x: 422, y: 268 },
  { x: 472, y: 270 },
  { x: 518, y: 272 },
  { x: 568, y: 275 },
  { x: 616, y: 278 },
];

export const SEA_LABELS: { name: string; x: number; y: number; size: number }[] = [
  { name: 'THE SUNSET SEA', x: 205, y: 910, size: 17 },
  { name: 'BAY OF ICE', x: 356, y: 356, size: 10 },
  { name: 'SHIVERING SEA', x: 1230, y: 528, size: 17 },
  { name: 'THE NARROW SEA', x: 842, y: 836, size: 16 },
  { name: 'THE BITE', x: 626, y: 620, size: 10 },
  { name: 'IRONMAN’S BAY', x: 396, y: 742, size: 9 },
  { name: 'BLACKWATER BAY', x: 702, y: 966, size: 9.5 },
  { name: 'SHIPBREAKER BAY', x: 768, y: 1102, size: 9.5 },
  { name: 'SEA OF DORNE', x: 672, y: 1214, size: 9 },
  { name: 'THE SUMMER SEA', x: 1140, y: 1384, size: 17 },
  { name: 'SMOKING SEA', x: 1492, y: 1244, size: 10 },
  { name: "SLAVER'S BAY", x: 1712, y: 1192, size: 10 },
  { name: 'THE DOTHRAKI SEA', x: 1625, y: 816, size: 14 },
  { name: 'JADE SEA', x: 2258, y: 1435, size: 15 },
];

/**
 * Canon Westeros & Essos road, trail, and sea-lane network.
 * Notice: The Kingsroad runs directly from Moat Cailin along the east bank of the Green Fork
 * to Inn at the Crossroads and King's Landing, while The Twins sits on the western river fork!
 */
export const ROUTE_EDGES: RouteEdge[] = [
  // === BEYOND THE WALL TRAILS ===
  {
    from: 'castle-black',
    to: 'crasters-keep',
    type: 'trail',
    roadName: 'Haunted Forest Ranging Trail',
    waypoints: [{ x: 510, y: 250 }],
    hazard: 'Wildling raiders & subzero blizzards',
  },
  {
    from: 'crasters-keep',
    to: 'fist-of-the-first-men',
    type: 'trail',
    roadName: 'Milkwater Ridge Track',
    waypoints: [{ x: 462, y: 212 }],
    hazard: 'Uncharted snowdrifts & Frostfang chill',
  },
  {
    from: 'crasters-keep',
    to: 'hardhome',
    type: 'trail',
    roadName: 'Storrold’s Point Trail',
    waypoints: [{ x: 572, y: 212 }],
    hazard: 'Frozen coastal cliffs',
  },
  // === THE WALL ===
  {
    from: 'shadow-tower',
    to: 'castle-black',
    type: 'road',
    roadName: 'Wall Patrol Road',
    waypoints: [{ x: 472, y: 276 }],
  },
  {
    from: 'castle-black',
    to: 'eastwatch',
    type: 'road',
    roadName: 'Wall Patrol Road',
    waypoints: [{ x: 566, y: 280 }],
  },
  // === THE KINGSROAD (CANON MAIN ARTERY!) ===
  {
    from: 'castle-black',
    to: 'winterfell',
    type: 'road',
    roadName: 'The Kingsroad',
    waypoints: [
      { x: 514, y: 332 },
      { x: 510, y: 392 },
    ],
  },
  {
    from: 'winterfell',
    to: 'moat-cailin',
    type: 'road',
    roadName: 'The Kingsroad',
    waypoints: [
      { x: 510, y: 508 },
      { x: 514, y: 576 },
    ],
  },
  {
    from: 'moat-cailin',
    to: 'crossroads-inn',
    type: 'road',
    roadName: 'The Kingsroad (Neck Causeway & Green Fork East)',
    waypoints: [
      { x: 516, y: 696 },
      { x: 536, y: 756 },
    ],
    hazard: 'Treacherous swamps of The Neck',
  },
  {
    from: 'crossroads-inn',
    to: 'harrenhal',
    type: 'road',
    roadName: 'Kingsroad (Trident South)',
    waypoints: [{ x: 556, y: 842 }],
  },
  {
    from: 'harrenhal',
    to: 'kings-landing',
    type: 'road',
    roadName: 'The Kingsroad',
    waypoints: [
      { x: 594, y: 896 },
      { x: 628, y: 932 },
    ],
  },
  {
    from: 'kings-landing',
    to: 'storms-end',
    type: 'road',
    roadName: 'Southern Kingsroad (Kingswood)',
    waypoints: [
      { x: 668, y: 1012 },
      { x: 694, y: 1044 },
    ],
  },
  // === THE TWINS & RIVERLANDS BRANCHES ===
  {
    from: 'moat-cailin',
    to: 'the-twins',
    type: 'road',
    roadName: 'Twins Crossing Road',
    waypoints: [{ x: 500, y: 688 }],
  },
  {
    from: 'the-twins',
    to: 'crossroads-inn',
    type: 'road',
    roadName: 'Green Fork West Road',
    waypoints: [{ x: 522, y: 774 }],
  },
  {
    from: 'the-twins',
    to: 'seagard',
    type: 'road',
    roadName: 'Seagard Road',
    waypoints: [{ x: 466, y: 736 }],
  },
  {
    from: 'seagard',
    to: 'riverrun',
    type: 'road',
    roadName: 'Western River Road',
    waypoints: [{ x: 458, y: 786 }],
  },
  {
    from: 'riverrun',
    to: 'crossroads-inn',
    type: 'road',
    roadName: 'The River Road',
    waypoints: [{ x: 516, y: 820 }],
  },
  {
    from: 'riverrun',
    to: 'harrenhal',
    type: 'road',
    roadName: 'Red Fork Road',
    waypoints: [{ x: 512, y: 850 }],
  },
  // === NORTHERN ROADS ===
  {
    from: 'castle-black',
    to: 'last-hearth',
    type: 'trail',
    roadName: 'Gift Track',
    waypoints: [{ x: 554, y: 308 }],
  },
  {
    from: 'last-hearth',
    to: 'dreadfort',
    type: 'trail',
    roadName: 'Last River Track',
    waypoints: [{ x: 604, y: 394 }],
  },
  {
    from: 'winterfell',
    to: 'dreadfort',
    type: 'road',
    roadName: 'Eastern North Road',
    waypoints: [{ x: 564, y: 446 }],
  },
  {
    from: 'dreadfort',
    to: 'karhold',
    type: 'trail',
    roadName: 'Karhold Road',
    waypoints: [{ x: 656, y: 422 }],
  },
  {
    from: 'winterfell',
    to: 'deepwood-motte',
    type: 'trail',
    roadName: 'Wolfswood Road',
    waypoints: [{ x: 456, y: 428 }],
  },
  {
    from: 'winterfell',
    to: 'torrhens-square',
    type: 'road',
    roadName: 'Torrhen’s Road',
    waypoints: [{ x: 480, y: 480 }],
  },
  {
    from: 'torrhens-square',
    to: 'barrowton',
    type: 'road',
    roadName: 'Barrowlands Road',
    waypoints: [{ x: 434, y: 544 }],
  },
  {
    from: 'barrowton',
    to: 'moat-cailin',
    type: 'trail',
    roadName: 'Saltspear Track',
    waypoints: [{ x: 468, y: 616 }],
  },
  {
    from: 'winterfell',
    to: 'white-harbor',
    type: 'road',
    roadName: 'White Knife Road',
    waypoints: [
      { x: 546, y: 500 },
      { x: 570, y: 544 },
    ],
  },
  {
    from: 'white-harbor',
    to: 'moat-cailin',
    type: 'road',
    roadName: 'White Harbor Causeway',
    waypoints: [{ x: 546, y: 616 }],
  },
  {
    from: 'moat-cailin',
    to: 'greywater-watch',
    type: 'trail',
    roadName: 'Crannog Bog Path',
    waypoints: [{ x: 494, y: 662 }],
    hazard: 'Shifting bogs & lizard-lions',
  },
  // === VALE & WESTERLANDS ROADS ===
  {
    from: 'crossroads-inn',
    to: 'bloody-gate',
    type: 'road',
    roadName: 'The High Road',
    waypoints: [{ x: 584, y: 798 }],
    hazard: 'Mountain clan raids along narrow cliffs',
  },
  {
    from: 'bloody-gate',
    to: 'the-eyrie',
    type: 'road',
    roadName: 'Giant’s Lance Ascent',
    waypoints: [{ x: 630, y: 774 }],
  },
  {
    from: 'the-eyrie',
    to: 'runestone',
    type: 'road',
    roadName: 'Vale Eastern Road',
    waypoints: [{ x: 676, y: 776 }],
  },
  {
    from: 'runestone',
    to: 'gulltown',
    type: 'road',
    roadName: 'Gulltown Road',
    waypoints: [{ x: 710, y: 804 }],
  },
  {
    from: 'riverrun',
    to: 'lannisport',
    type: 'road',
    roadName: 'The River Road (Golden Tooth Pass)',
    waypoints: [
      { x: 434, y: 874 },
      { x: 406, y: 908 },
    ],
  },
  {
    from: 'lannisport',
    to: 'casterly-rock',
    type: 'road',
    roadName: 'Lion’s Approach',
    waypoints: [],
  },
  {
    from: 'casterly-rock',
    to: 'the-crag',
    type: 'road',
    roadName: 'Northern Coast Road',
    waypoints: [{ x: 372, y: 876 }],
  },
  {
    from: 'lannisport',
    to: 'kings-landing',
    type: 'road',
    roadName: 'The Goldroad',
    waypoints: [
      { x: 462, y: 942 },
      { x: 558, y: 954 },
    ],
  },
  {
    from: 'kings-landing',
    to: 'duskendale',
    type: 'road',
    roadName: 'Duskendale Coast Road',
    waypoints: [{ x: 658, y: 938 }],
  },
  // === REACH, STORMLANDS & DORNE ROADS ===
  {
    from: 'kings-landing',
    to: 'bitterbridge',
    type: 'road',
    roadName: 'The Roseroad',
    waypoints: [{ x: 598, y: 992 }],
  },
  {
    from: 'bitterbridge',
    to: 'highgarden',
    type: 'road',
    roadName: 'The Roseroad',
    waypoints: [{ x: 498, y: 1068 }],
  },
  {
    from: 'highgarden',
    to: 'oldtown',
    type: 'road',
    roadName: 'The Roseroad',
    waypoints: [{ x: 404, y: 1164 }],
  },
  {
    from: 'lannisport',
    to: 'crakehall',
    type: 'road',
    roadName: 'The Ocean Road',
    waypoints: [{ x: 372, y: 964 }],
  },
  {
    from: 'crakehall',
    to: 'highgarden',
    type: 'road',
    roadName: 'The Ocean Road',
    waypoints: [{ x: 404, y: 1054 }],
  },
  {
    from: 'highgarden',
    to: 'horn-hill',
    type: 'road',
    roadName: 'Horn Hill Road',
    waypoints: [{ x: 452, y: 1140 }],
  },
  {
    from: 'horn-hill',
    to: 'nightsong',
    type: 'road',
    roadName: 'Marcher Highway',
    waypoints: [{ x: 510, y: 1162 }],
  },
  {
    from: 'storms-end',
    to: 'summerhall',
    type: 'road',
    roadName: 'Stormlands Interior Road',
    waypoints: [{ x: 664, y: 1094 }],
  },
  {
    from: 'summerhall',
    to: 'nightsong',
    type: 'road',
    roadName: 'Dornish Marches Road',
    waypoints: [{ x: 584, y: 1134 }],
  },
  {
    from: 'summerhall',
    to: 'yronwood',
    type: 'road',
    roadName: 'The Boneway',
    waypoints: [{ x: 612, y: 1170 }],
    hazard: 'Steep Red Mountain switchbacks',
  },
  {
    from: 'nightsong',
    to: 'starfall',
    type: 'road',
    roadName: "The Prince's Pass",
    waypoints: [
      { x: 514, y: 1204 },
      { x: 480, y: 1236 },
    ],
    hazard: 'High desert pass through Red Mountains',
  },
  {
    from: 'starfall',
    to: 'yronwood',
    type: 'trail',
    roadName: 'Dornish Foothills Trail',
    waypoints: [{ x: 530, y: 1246 }],
  },
  {
    from: 'yronwood',
    to: 'sunspear',
    type: 'road',
    roadName: 'Greenblood Highway',
    waypoints: [{ x: 690, y: 1264 }],
    hazard: 'Arid desert heat',
  },
  // === ESSOS VALYRIAN ROADS & CARAVAN ROUTES ===
  {
    from: 'pentos',
    to: 'norvos',
    type: 'road',
    roadName: 'Valyrian Highway (North)',
    waypoints: [{ x: 1066, y: 862 }],
  },
  {
    from: 'norvos',
    to: 'qohor',
    type: 'road',
    roadName: 'Valyrian Highway',
    waypoints: [{ x: 1228, y: 824 }],
  },
  {
    from: 'qohor',
    to: 'vaes-dothrak',
    type: 'trail',
    roadName: 'Dothraki Sea Caravan Trail',
    waypoints: [
      { x: 1476, y: 810 },
      { x: 1640, y: 780 },
    ],
    hazard: 'Wandering Dothraki khalasars',
  },
  {
    from: 'pentos',
    to: 'myr',
    type: 'road',
    roadName: 'Disputed Lands Road',
    waypoints: [{ x: 1008, y: 1016 }],
  },
  {
    from: 'myr',
    to: 'volantis',
    type: 'road',
    roadName: 'Southern Valyrian Road',
    waypoints: [{ x: 1152, y: 1154 }],
  },
  {
    from: 'volantis',
    to: 'mantarys',
    type: 'road',
    roadName: 'The Demon Road',
    waypoints: [{ x: 1396, y: 1152 }],
    hazard: 'Barren volcanic ash plains & bandits',
  },
  {
    from: 'mantarys',
    to: 'meereen',
    type: 'road',
    roadName: 'Ghiscari Highway',
    waypoints: [
      { x: 1648, y: 1092 },
      { x: 1726, y: 1068 },
    ],
  },
  {
    from: 'meereen',
    to: 'yunkai',
    type: 'road',
    roadName: "Slaver's Bay Coastal Road",
    waypoints: [{ x: 1776, y: 1138 }],
  },
  {
    from: 'yunkai',
    to: 'astapor',
    type: 'road',
    roadName: "Slaver's Bay Coastal Road",
    waypoints: [{ x: 1774, y: 1202 }],
  },
  {
    from: 'meereen',
    to: 'vaes-dothrak',
    type: 'trail',
    roadName: 'Skahazadhan Steppe Trail',
    waypoints: [{ x: 1806, y: 924 }],
  },
  {
    from: 'meereen',
    to: 'qarth',
    type: 'trail',
    roadName: 'Red Waste Caravan Route',
    waypoints: [
      { x: 1936, y: 1188 },
      { x: 2054, y: 1246 },
    ],
    hazard: 'Extreme Red Waste desert heat & scarce water',
  },

  // === SEA LANES (NARROW SEA, SUNSET SEA, SUMMER SEA) ===
  {
    from: 'eastwatch',
    to: 'hardhome',
    type: 'sea',
    roadName: 'Bay of Seals Patrol Lane',
    waypoints: [{ x: 648, y: 242 }],
    hazard: 'Floating sea ice & autumn gales',
  },
  {
    from: 'eastwatch',
    to: 'white-harbor',
    type: 'sea',
    roadName: 'Shivering Sea Coastal Lane',
    waypoints: [
      { x: 754, y: 386 },
      { x: 726, y: 534 },
    ],
  },
  {
    from: 'white-harbor',
    to: 'braavos',
    type: 'sea',
    roadName: 'Northern Narrow Sea Crossing',
    waypoints: [{ x: 786, y: 616 }],
  },
  {
    from: 'white-harbor',
    to: 'gulltown',
    type: 'sea',
    roadName: 'Bite & Fingers Sea Lane',
    waypoints: [{ x: 758, y: 710 }],
  },
  {
    from: 'gulltown',
    to: 'braavos',
    type: 'sea',
    roadName: 'Vale–Braavos Merchant Lane',
    waypoints: [{ x: 842, y: 742 }],
  },
  {
    from: 'gulltown',
    to: 'dragonstone',
    type: 'sea',
    roadName: 'Bay of Crabs Sea Lane',
    waypoints: [{ x: 778, y: 882 }],
  },
  {
    from: 'kings-landing',
    to: 'driftmark',
    type: 'sea',
    roadName: 'Blackwater Bay Ferry',
    waypoints: [{ x: 686, y: 954 }],
  },
  {
    from: 'driftmark',
    to: 'dragonstone',
    type: 'sea',
    roadName: 'Gullet Channel',
    waypoints: [],
  },
  {
    from: 'kings-landing',
    to: 'dragonstone',
    type: 'sea',
    roadName: 'Royal Fleet Channel',
    waypoints: [{ x: 702, y: 942 }],
  },
  {
    from: 'dragonstone',
    to: 'pentos',
    type: 'sea',
    roadName: 'Central Narrow Sea Crossing',
    waypoints: [{ x: 866, y: 926 }],
  },
  {
    from: 'dragonstone',
    to: 'storms-end',
    type: 'sea',
    roadName: 'Shipbreaker Bay Approach',
    waypoints: [{ x: 778, y: 1004 }],
    hazard: 'Sudden Shipbreaker Bay squalls',
  },
  {
    from: 'storms-end',
    to: 'tarth',
    type: 'sea',
    roadName: 'Tarth Strait',
    waypoints: [],
  },
  {
    from: 'storms-end',
    to: 'sunspear',
    type: 'sea',
    roadName: 'Cape Wrath Sea Lane',
    waypoints: [{ x: 800, y: 1182 }],
  },
  {
    from: 'storms-end',
    to: 'tyrosh',
    type: 'sea',
    roadName: 'Narrow Sea Southern Lane',
    waypoints: [{ x: 836, y: 1110 }],
  },
  {
    from: 'sunspear',
    to: 'tyrosh',
    type: 'sea',
    roadName: 'Stepstones Strait',
    waypoints: [{ x: 846, y: 1212 }],
    hazard: 'Stepstones pirate fleets',
  },
  {
    from: 'sunspear',
    to: 'lys',
    type: 'sea',
    roadName: 'Summer Sea Trade Lane',
    waypoints: [{ x: 882, y: 1272 }],
    hazard: 'Corsairs near the Stepstones',
  },
  {
    from: 'sunspear',
    to: 'starfall',
    type: 'sea',
    roadName: 'Dornish Southern Coast',
    waypoints: [{ x: 604, y: 1366 }],
  },
  {
    from: 'starfall',
    to: 'the-arbor',
    type: 'sea',
    roadName: 'Redwyne Approach',
    waypoints: [{ x: 386, y: 1304 }],
  },
  {
    from: 'the-arbor',
    to: 'oldtown',
    type: 'sea',
    roadName: 'Whispering Sound',
    waypoints: [{ x: 344, y: 1256 }],
  },
  {
    from: 'oldtown',
    to: 'lannisport',
    type: 'sea',
    roadName: 'Sunset Sea Merchant Route',
    waypoints: [{ x: 312, y: 1082 }],
  },
  {
    from: 'lannisport',
    to: 'pyke',
    type: 'sea',
    roadName: "Ironman's Bay Crossing",
    waypoints: [{ x: 340, y: 856 }],
    hazard: 'Ironborn reaver patrols',
  },
  {
    from: 'pyke',
    to: 'great-wyk',
    type: 'sea',
    roadName: 'Iron Channel',
    waypoints: [],
  },
  {
    from: 'pyke',
    to: 'seagard',
    type: 'sea',
    roadName: "Ironman's Bay East",
    waypoints: [{ x: 400, y: 762 }],
  },
  {
    from: 'pyke',
    to: 'bear-island',
    type: 'sea',
    roadName: 'Northern Sunset Sea Lane',
    waypoints: [
      { x: 282, y: 556 },
      { x: 294, y: 396 },
    ],
  },
  // === ESSOS SEA LANES ===
  {
    from: 'braavos',
    to: 'lorath',
    type: 'sea',
    roadName: 'Shivering Sea Lane',
    waypoints: [{ x: 1034, y: 606 }],
  },
  {
    from: 'braavos',
    to: 'pentos',
    type: 'sea',
    roadName: 'Andalos Coast Sea Lane',
    waypoints: [{ x: 896, y: 792 }],
  },
  {
    from: 'pentos',
    to: 'tyrosh',
    type: 'sea',
    roadName: 'Free Cities Western Lane',
    waypoints: [{ x: 904, y: 1040 }],
  },
  {
    from: 'tyrosh',
    to: 'myr',
    type: 'sea',
    roadName: 'Sea of Myrth Channel',
    waypoints: [{ x: 974, y: 1126 }],
  },
  {
    from: 'tyrosh',
    to: 'lys',
    type: 'sea',
    roadName: 'Lysene Strait',
    waypoints: [{ x: 952, y: 1200 }],
  },
  {
    from: 'lys',
    to: 'volantis',
    type: 'sea',
    roadName: 'Volantene Summer Sea Lane',
    waypoints: [{ x: 1134, y: 1254 }],
  },
  {
    from: 'volantis',
    to: 'old-valyria',
    type: 'sea',
    roadName: 'Smoking Sea Passage',
    waypoints: [{ x: 1384, y: 1284 }],
    hazard: 'Boiling volcanic waters & Stone Men',
  },
  {
    from: 'volantis',
    to: 'astapor',
    type: 'sea',
    roadName: 'Southern Valyria Bypass',
    waypoints: [
      { x: 1456, y: 1384 },
      { x: 1656, y: 1352 },
    ],
  },
  {
    from: 'astapor',
    to: 'yunkai',
    type: 'sea',
    roadName: "Slaver's Bay Coastal Ferry",
    waypoints: [{ x: 1732, y: 1206 }],
  },
  {
    from: 'yunkai',
    to: 'meereen',
    type: 'sea',
    roadName: "Slaver's Bay Inner Channel",
    waypoints: [{ x: 1738, y: 1134 }],
  },
  {
    from: 'astapor',
    to: 'qarth',
    type: 'sea',
    roadName: 'Summer Sea – Jade Gates Lane',
    waypoints: [{ x: 1948, y: 1378 }],
  },
  {
    from: 'qarth',
    to: 'asshai',
    type: 'sea',
    roadName: 'Jade Sea Spice Route',
    waypoints: [{ x: 2224, y: 1344 }],
  },
];

export const CHARACTER_JOURNEYS: CharacterJourney[] = [
  {
    id: 'arya',
    character: 'Arya Stark',
    title: 'From Winterfell to Braavos & Home',
    color: '#0284c7',
    stops: ['winterfell', 'kings-landing', 'harrenhal', 'the-twins', 'gulltown', 'braavos', 'the-twins', 'winterfell'],
    description: 'Fleeing south after Ned Stark’s arrest, crossing the war-torn Riverlands to the House of Black and White before returning north.',
  },
  {
    id: 'daenerys',
    character: 'Daenerys Targaryen',
    title: 'March Across Essos to Westeros',
    color: '#dc2626',
    stops: ['pentos', 'vaes-dothrak', 'qarth', 'astapor', 'yunkai', 'meereen', 'dragonstone', 'winterfell', 'kings-landing'],
    description: 'From exile in Pentos across the Dothraki Sea, Red Waste, and Slaver’s Bay to Dragonstone and the Seven Kingdoms.',
  },
  {
    id: 'jon',
    character: 'Jon Snow',
    title: 'The Watch & the Northern Campaigns',
    color: '#475569',
    stops: ['winterfell', 'castle-black', 'fist-of-the-first-men', 'castle-black', 'hardhome', 'winterfell', 'dragonstone', 'kings-landing', 'castle-black'],
    description: 'Swearing vows at Castle Black, ranging Beyond the Wall to the Fist and Hardhome, and uniting the realm against winter.',
  },
  {
    id: 'tyrion',
    character: 'Tyrion Lannister',
    title: 'The Grand Tour & Eastern Exile',
    color: '#d97706',
    stops: ['casterly-rock', 'winterfell', 'castle-black', 'the-eyrie', 'kings-landing', 'pentos', 'volantis', 'meereen', 'dragonstone', 'kings-landing'],
    description: 'Journeying from the Wall to the Sky Cells of the Eyrie, defending King’s Landing, and sailing east to serve in Meereen.',
  },
];

export const CITY_BLUEPRINTS: Record<string, CityBlueprint> = {
  'kings-landing': {
    locationId: 'kings-landing',
    radius: 34,
    wallPath: [
      { x: -29, y: -18 },
      { x: -11, y: -27 },
      { x: 18, y: -24 },
      { x: 31, y: -6 },
      { x: 27, y: 14 },
      { x: 7, y: 22 },
      { x: -22, y: 18 },
      { x: -31, y: 2 },
    ],
    streets: [
      [
        { x: -27, y: -4 },
        { x: -7, y: -5 },
        { x: 11, y: -2 },
        { x: 27, y: 0 },
      ],
      [
        { x: -7, y: -25 },
        { x: -5, y: -5 },
        { x: -2, y: 20 },
      ],
      [
        { x: 13, y: -22 },
        { x: 11, y: -2 },
        { x: 16, y: 16 },
      ],
      [
        { x: -20, y: 7 },
        { x: 5, y: 9 },
        { x: 22, y: 7 },
      ],
    ],
    districts: [
      { name: 'Flea Bottom', dx: 8, dy: -11 },
      { name: 'Street of Steel', dx: -15, dy: -12 },
      { name: 'Blackwater Docks', dx: 2, dy: 26 },
    ],
    landmarks: [
      { name: 'The Red Keep', kind: 'keep', dx: 24, dy: 3 },
      { name: 'Great Sept of Baelor', kind: 'sept', dx: -13, dy: 3 },
      { name: 'Dragonpit Ruins', kind: 'monument', dx: 4, dy: -21 },
      { name: 'Mud Gate', kind: 'gate', dx: 0, dy: 20 },
      { name: 'Lion Gate', kind: 'gate', dx: -29, dy: -2 },
      { name: 'Old Gate', kind: 'gate', dx: 19, dy: -22 },
    ],
  },
  winterfell: {
    locationId: 'winterfell',
    radius: 32,
    wallPath: [
      { x: -24, y: -22 },
      { x: 24, y: -22 },
      { x: 26, y: 20 },
      { x: -26, y: 20 },
    ],
    streets: [
      [
        { x: -24, y: 0 },
        { x: 25, y: 0 },
      ],
      [
        { x: 0, y: -22 },
        { x: 0, y: 20 },
      ],
      [
        { x: -18, y: 20 },
        { x: -18, y: 31 },
        { x: 17, y: 31 },
      ],
    ],
    districts: [
      { name: 'Godswood (3 Acres)', dx: -13, dy: -18 },
      { name: 'Winter Town', dx: 0, dy: 29 },
    ],
    landmarks: [
      { name: 'Great Keep', kind: 'keep', dx: 13, dy: -9 },
      { name: 'Heart Tree', kind: 'monument', dx: -13, dy: -7 },
      { name: 'Stark Crypts', kind: 'sept', dx: -13, dy: 11 },
      { name: 'Broken Tower', kind: 'keep', dx: 15, dy: 11 },
      { name: 'South Gate', kind: 'gate', dx: 0, dy: 20 },
    ],
  },
  oldtown: {
    locationId: 'oldtown',
    radius: 33,
    wallPath: [
      { x: -26, y: -22 },
      { x: 18, y: -24 },
      { x: 26, y: 11 },
      { x: 4, y: 22 },
      { x: -24, y: 16 },
    ],
    streets: [
      [
        { x: -22, y: -5 },
        { x: 22, y: -5 },
      ],
      [
        { x: 2, y: -22 },
        { x: 2, y: 20 },
      ],
    ],
    districts: [
      { name: 'Honeywine Quays', dx: -2, dy: 13 },
      { name: 'Thieves Market', dx: -14, dy: -14 },
    ],
    landmarks: [
      { name: 'The Hightower', kind: 'monument', dx: -15, dy: 26 },
      { name: 'The Citadel', kind: 'keep', dx: 13, dy: -10 },
      { name: 'Starry Sept', kind: 'sept', dx: -11, dy: -1 },
      { name: 'Harbor Wharf', kind: 'harbor', dx: 9, dy: 20 },
    ],
  },
  braavos: {
    locationId: 'braavos',
    radius: 34,
    wallPath: [
      { x: -27, y: -15 },
      { x: -9, y: -26 },
      { x: 20, y: -22 },
      { x: 29, y: 4 },
      { x: 16, y: 24 },
      { x: -20, y: 20 },
    ],
    streets: [
      [
        { x: -27, y: 0 },
        { x: 29, y: 0 },
      ],
      [
        { x: 0, y: -24 },
        { x: 4, y: 22 },
      ],
      [
        { x: -16, y: -18 },
        { x: 18, y: 16 },
      ],
    ],
    districts: [
      { name: 'Ragman’s Harbor', dx: -14, dy: 11 },
      { name: 'Purple Harbor', dx: 14, dy: 10 },
    ],
    landmarks: [
      { name: 'Titan of Braavos', kind: 'monument', dx: -26, dy: -18 },
      { name: 'Iron Bank', kind: 'keep', dx: 10, dy: -11 },
      { name: 'House of Black & White', kind: 'sept', dx: 20, dy: -4 },
      { name: 'The Arsenal', kind: 'harbor', dx: -10, dy: -16 },
    ],
  },
  'castle-black': {
    locationId: 'castle-black',
    radius: 30,
    wallPath: [
      { x: -32, y: -10 },
      { x: 32, y: -10 },
      { x: 32, y: -2 },
      { x: -32, y: -2 },
    ],
    streets: [
      [
        { x: 0, y: -16 },
        { x: 0, y: 25 },
      ],
      [
        { x: -22, y: 9 },
        { x: 22, y: 9 },
      ],
    ],
    districts: [
      { name: 'Training Yard', dx: -12, dy: 16 },
      { name: 'Kingsroad Terminus', dx: 0, dy: 27 },
    ],
    landmarks: [
      { name: 'The Wall (700 ft)', kind: 'monument', dx: 0, dy: -8 },
      { name: 'Winch Elevator', kind: 'gate', dx: 11, dy: -1 },
      { name: 'Lord Commander’s Tower', kind: 'keep', dx: 16, dy: 12 },
      { name: 'Hardin’s Tower', kind: 'keep', dx: -16, dy: 6 },
    ],
  },
  meereen: {
    locationId: 'meereen',
    radius: 33,
    wallPath: [
      { x: -26, y: -20 },
      { x: 24, y: -20 },
      { x: 27, y: 18 },
      { x: -24, y: 18 },
    ],
    streets: [
      [
        { x: -24, y: 0 },
        { x: 26, y: 0 },
      ],
      [
        { x: 0, y: -20 },
        { x: 0, y: 18 },
      ],
    ],
    districts: [
      { name: 'Harbor Ward', dx: -15, dy: 11 },
      { name: 'Temple District', dx: 13, dy: 11 },
    ],
    landmarks: [
      { name: 'Great Pyramid', kind: 'keep', dx: 0, dy: -4 },
      { name: 'Daznak’s Pit', kind: 'monument', dx: 16, dy: -12 },
      { name: 'Temple of the Graces', kind: 'sept', dx: -13, dy: -10 },
      { name: 'Main Gate', kind: 'gate', dx: 26, dy: 2 },
    ],
  },
};
