export const HARYANA_LOCATIONS = [
    "Agra",
    "Alalpur",
    "Ambala",
    "Asavata",
    "Badoli",
    "Bahadurgarh",
    "Ballabgarh",
    "Bawal",
    "Beri",
    "Bhiwani",
    "Chandigarh",
    "Charkhi Dadri",
    "Delhi",
    "Dharuhera",
    "Dhighot",
    "Durgapur",
    "Faridabad",
    "Fatehabad",
    "Gurugram",
    "Gurvari",
    "Haridwar",
    "Hasanpur",
    "Hassanpur",
    "Hathin",
    "Hisar",
    "Hissar",
    "Hodal",
    "Jaipur",
    "Jatoli",
    "Jhajjar",
    "Jind",
    "Kaithal",
    "Kalanour",
    "Karnal",
    "Kithwari",
    "Koshli",
    "Kulana",
    "Kurukshetra",
    "Kyaroli",
    "Mahendragarh",
    "Mindkola",
    "Mitrol",
    "Mohna",
    "Narnoul",
    "Nuh",
    "Palwal",
    "Panchkula",
    "Panipat",
    "Pingava",
    "Rewari",
    "Rohtak",
    "Sehlangh",
    "Sirsa",
    "Sohna",
    "Sonipat",
    "Taoru",
    "Utawar",
    "Yamuna Nagar",
    "Yamunanagar"
];

export const CITY_COORDS = {
    "Hisar": { lat: 29.1492, lng: 75.7217 },
    "Delhi": { lat: 28.6139, lng: 77.2090 },
    "Rohtak": { lat: 28.8955, lng: 76.6066 },
    "Bahadurgarh": { lat: 28.6924, lng: 76.9240 },
    "Gurugram": { lat: 28.4595, lng: 77.0266 },
    "Gurgaon": { lat: 28.4595, lng: 77.0266 },
    "Chandigarh": { lat: 30.7333, lng: 76.7794 },
    "Panipat": { lat: 29.3909, lng: 76.9635 },
    "Ambala": { lat: 30.3782, lng: 76.7767 },
    "Sirsa": { lat: 29.5335, lng: 75.0177 },
    "Fatehabad": { lat: 29.5122, lng: 75.4544 },
    "Rewari": { lat: 28.1833, lng: 76.6167 },
    "Sonipat": { lat: 28.9948, lng: 77.0194 },
    "Karnal": { lat: 29.6857, lng: 76.9907 },
    "Palwal": { lat: 28.1487, lng: 77.3320 },
    "Faridabad": { lat: 28.4089, lng: 77.3178 },
    "Bhiwani": { lat: 28.7836, lng: 76.1398 },
    "Yamuna Nagar": { lat: 30.1290, lng: 77.2674 },
    "Yamunanagar": { lat: 30.1290, lng: 77.2674 },
    "Kaithal": { lat: 29.8015, lng: 76.3995 },
    "Haridwar": { lat: 29.9457, lng: 78.1642 },
    "Jhajjar": { lat: 28.6063, lng: 76.6565 },
    "Barwala": { lat: 29.3551, lng: 75.9126 },
    "Delhi Kashmiri Gate": { lat: 28.6664, lng: 77.2332 },
    "Delhi Anand Vihar": { lat: 28.6469, lng: 77.3160 },
    "Sohna": { lat: 28.2460, lng: 77.0682 },
    "Delhi Sarai Kale Khan": { lat: 28.5907, lng: 77.2575 },
    "Dharuhera": { lat: 28.2057, lng: 76.7918 },
    "Siwani": { lat: 28.9167, lng: 75.6167 },
    "Jind": { lat: 29.3198, lng: 76.2974 },
    "Meham": { lat: 28.9733, lng: 76.3536 },
    "Ballabhgarh": { lat: 28.3418, lng: 77.3186 },
    "Dehradun": { lat: 30.3165, lng: 78.0322 },
    "Saharanpur": { lat: 29.9640, lng: 77.5448 },
    "Narnaul": { lat: 28.0428, lng: 76.1026 },
    "Ateli": { lat: 28.1064, lng: 76.2829 },
    "Mahendragarh": { lat: 28.2690, lng: 76.1557 },
    "Panchkula": { lat: 30.6942, lng: 76.8606 },
    "Jaipur": { lat: 26.9124, lng: 75.7873 },
    "Najafgarh": { lat: 28.6090, lng: 76.9835 },
    "Kalanaur": { lat: 28.8354, lng: 76.4024 },
    "Gharaunda": { lat: 29.5350, lng: 76.9723 }
};

export const BUS_ROUTES_DB = [
    {
        "source": "Palwal",
        "dest": "Chandigarh",
        "via": [
            "Delhi"
        ],
        "buses": [
            {
                "number": "HR-PA-9288",
                "departure": "03:30",
                "lat": 27.673466314378125,
                "lng": 76.07485501877537,
                "currentNextStop": "Delhi"
            },
            {
                "number": "HR-PA-5390",
                "departure": "04:30",
                "lat": 29.134439442560055,
                "lng": 76.50545005257167,
                "currentNextStop": "Delhi"
            },
            {
                "number": "HR-PA-1955",
                "departure": "05:00",
                "lat": 28.114733656125065,
                "lng": 77.45328395023701,
                "currentNextStop": "Delhi"
            },
            {
                "number": "HR-PA-5053",
                "departure": "06:30",
                "lat": 28.772045176109433,
                "lng": 75.92631909908839,
                "currentNextStop": "Delhi"
            },
            {
                "number": "HR-PA-5485",
                "departure": "07:00",
                "lat": 29.12742533653795,
                "lng": 75.51397959712207,
                "currentNextStop": "Delhi"
            },
            {
                "number": "HR-PA-7250",
                "departure": "07:30",
                "lat": 28.016679035634528,
                "lng": 76.32540192668196,
                "currentNextStop": "Delhi"
            },
            {
                "number": "HR-PA-3219",
                "departure": "09:15",
                "lat": 29.48059217188198,
                "lng": 77.07513118817585,
                "currentNextStop": "Delhi"
            },
            {
                "number": "HR-PA-7431",
                "departure": "12:30",
                "lat": 29.29011311596437,
                "lng": 76.69140810828216,
                "currentNextStop": "Delhi"
            }
        ]
    },
    {
        "source": "Hodal",
        "dest": "Chandigarh",
        "via": [
            "Delhi"
        ],
        "buses": [
            {
                "number": "HR-PA-9336",
                "departure": "04:20",
                "lat": 27.63382038894367,
                "lng": 75.86838479632644,
                "currentNextStop": "Delhi"
            }
        ]
    },
    {
        "source": "Hasanpur",
        "dest": "Chandigarh",
        "via": [
            "Delhi"
        ],
        "buses": [
            {
                "number": "HR-PA-2504",
                "departure": "03:40",
                "lat": 28.448860999774574,
                "lng": 75.65943367017306,
                "currentNextStop": "Delhi"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Kaithal",
        "via": [
            "Delhi"
        ],
        "buses": [
            {
                "number": "HR-PA-5632",
                "departure": "05:40",
                "lat": 28.455932838791533,
                "lng": 75.74746415597677,
                "currentNextStop": "Delhi"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Yamuna Nagar",
        "via": [
            "Delhi"
        ],
        "buses": [
            {
                "number": "HR-PA-4373",
                "departure": "05:15",
                "lat": 27.7223418617469,
                "lng": 76.32721594942934,
                "currentNextStop": "Delhi"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Haridwar",
        "via": [
            "Delhi"
        ],
        "buses": [
            {
                "number": "HR-PA-6464",
                "departure": "06:00",
                "lat": 28.155784757227273,
                "lng": 77.0154905407466,
                "currentNextStop": "Delhi"
            },
            {
                "number": "HR-PA-2397",
                "departure": "11:00",
                "lat": 27.793379250640356,
                "lng": 77.32183621404269,
                "currentNextStop": "Delhi"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Jaipur",
        "via": [
            "Gurugram"
        ],
        "buses": [
            {
                "number": "HR-PA-3263",
                "departure": "05:30",
                "lat": 28.091377708041218,
                "lng": 76.20102818536276,
                "currentNextStop": "Gurugram"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Gurugram",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-9096",
                "departure": "05:30",
                "lat": 27.92396892019604,
                "lng": 75.62486478680567,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-4822",
                "departure": "05:40",
                "lat": 28.173034479260604,
                "lng": 75.56332855159724,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-5326",
                "departure": "06:00",
                "lat": 28.32642271636876,
                "lng": 76.71110285236531,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-4937",
                "departure": "06:30",
                "lat": 28.939105588191087,
                "lng": 75.62606879332131,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-8285",
                "departure": "07:00",
                "lat": 27.842919816254682,
                "lng": 77.04042914691088,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-9299",
                "departure": "07:30",
                "lat": 28.583828601523173,
                "lng": 76.00071815283394,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-1878",
                "departure": "08:00",
                "lat": 28.881931269598113,
                "lng": 75.86430190958916,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-2238",
                "departure": "08:30",
                "lat": 28.823290978539106,
                "lng": 76.73641087496505,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-BH-7974",
                "departure": "08:50",
                "lat": 28.585537868393406,
                "lng": 76.02804709878498,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HI-5920",
                "departure": "09:00",
                "lat": 27.74196167904269,
                "lng": 76.48552105868757,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-JH-4170",
                "departure": "09:20",
                "lat": 27.957731037024267,
                "lng": 76.32833577202038,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-GU-5217",
                "departure": "09:40",
                "lat": 27.865655469926434,
                "lng": 76.45348647534074,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-GU-4337",
                "departure": "10:00",
                "lat": 28.371357034379496,
                "lng": 77.46642894557968,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-GU-6072",
                "departure": "10:30",
                "lat": 28.66850375979376,
                "lng": 77.49141478090733,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-1882",
                "departure": "11:00",
                "lat": 27.669069039032607,
                "lng": 75.78915623738287,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-GU-3308",
                "departure": "11:10",
                "lat": 28.510628199159203,
                "lng": 76.32947627721455,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-1608",
                "departure": "11:30",
                "lat": 29.363906284707586,
                "lng": 76.43735636048766,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-3754",
                "departure": "12:00",
                "lat": 29.217900010073404,
                "lng": 76.94802026162385,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-GU-6937",
                "departure": "12:30",
                "lat": 28.34470140715433,
                "lng": 76.89620172072807,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-3450",
                "departure": "13:00",
                "lat": 29.398576501770865,
                "lng": 76.47354836217872,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-2338",
                "departure": "13:30",
                "lat": 27.63026435137077,
                "lng": 75.85929610893915,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-4864",
                "departure": "14:00",
                "lat": 27.740406124690995,
                "lng": 76.3901956108131,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-1093",
                "departure": "14:30",
                "lat": 29.03428285497057,
                "lng": 76.34207336326239,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-1265",
                "departure": "14:50",
                "lat": 27.679686899048175,
                "lng": 75.90148690535447,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-4708",
                "departure": "15:00",
                "lat": 28.97235915662978,
                "lng": 77.20235825787475,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-BH-4648",
                "departure": "15:05",
                "lat": 27.806099318943552,
                "lng": 75.68250568929568,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-7724",
                "departure": "15:30",
                "lat": 27.97724642326561,
                "lng": 75.53303158879109,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-1950",
                "departure": "16:00",
                "lat": 28.572147747502953,
                "lng": 77.26455780600425,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-5837",
                "departure": "17:00",
                "lat": 27.96525867636832,
                "lng": 76.71320942916171,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-7180",
                "departure": "18:30",
                "lat": 27.649466789936277,
                "lng": 75.62077944315693,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Bhiwani",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-BH-1332",
                "departure": "08:50",
                "lat": 29.41687177433155,
                "lng": 76.47016966344022,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-BH-8055",
                "departure": "15:05",
                "lat": 27.754995351258998,
                "lng": 75.55091307925056,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Hissar",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-3393",
                "departure": "05:40",
                "lat": 27.878398187758712,
                "lng": 76.83820125387152,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HI-8684",
                "departure": "09:00",
                "lat": 27.821461045155093,
                "lng": 77.38767028057558,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Bahadurgarh",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-JH-6540",
                "departure": "09:20",
                "lat": 28.82720631910091,
                "lng": 76.5193988587776,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-1874",
                "departure": "16:00",
                "lat": 28.692177308643743,
                "lng": 77.20813592790893,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Jhajjar",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-8667",
                "departure": "11:00",
                "lat": 27.84051643681247,
                "lng": 77.4236929488521,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-4058",
                "departure": "11:30",
                "lat": 27.996698289484446,
                "lng": 76.37754704918426,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Rohtak",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-3122",
                "departure": "12:00",
                "lat": 27.760270935822774,
                "lng": 77.46511671554977,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-1482",
                "departure": "14:00",
                "lat": 28.097111592815978,
                "lng": 76.09695149748215,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Beri",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-9569",
                "departure": "12:50",
                "lat": 28.962023425301865,
                "lng": 76.949397311921,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Bawal",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-5490",
                "departure": "13:00",
                "lat": 27.501132434332725,
                "lng": 77.4572073268769,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Kalanour",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-3946",
                "departure": "13:30",
                "lat": 28.75634838037864,
                "lng": 77.0867634341996,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Sehlangh",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-3158",
                "departure": "14:30",
                "lat": 29.109679638422755,
                "lng": 76.23717014232255,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Koshli",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-6147",
                "departure": "14:50",
                "lat": 29.364999088008815,
                "lng": 77.35555376239545,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Kulana",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-PA-9784",
                "departure": "15:30",
                "lat": 27.66343997004697,
                "lng": 76.60599765237038,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Hasanpur",
        "via": [
            "Kyaroli",
            "Jatoli",
            "Dhighot",
            "Badoli",
            "Asavata"
        ],
        "buses": [
            {
                "number": "HR-PA-1531",
                "departure": "07:00",
                "lat": 27.674645844733497,
                "lng": 75.52256491375721,
                "currentNextStop": "Kyaroli"
            },
            {
                "number": "HR-PA-5500",
                "departure": "07:30",
                "lat": 29.178535539862125,
                "lng": 75.51435359479089,
                "currentNextStop": "Jatoli"
            },
            {
                "number": "HR-PA-2753",
                "departure": "08:00",
                "lat": 27.5023537133563,
                "lng": 76.33305581943992,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-8087",
                "departure": "08:30",
                "lat": 28.742172824321802,
                "lng": 76.11576941024374,
                "currentNextStop": "Badoli"
            },
            {
                "number": "HR-PA-7003",
                "departure": "09:30",
                "lat": 28.973049723174032,
                "lng": 75.6059494277168,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-7030",
                "departure": "10:30",
                "lat": 28.042514774457132,
                "lng": 75.67737316364658,
                "currentNextStop": "Kyaroli"
            },
            {
                "number": "HR-PA-8283",
                "departure": "11:00",
                "lat": 29.127877959768398,
                "lng": 75.62671925061098,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-7459",
                "departure": "11:30",
                "lat": 28.71625262143447,
                "lng": 76.23981867977085,
                "currentNextStop": "Badoli"
            },
            {
                "number": "HR-PA-7800",
                "departure": "12:00",
                "lat": 29.083649476490784,
                "lng": 76.1208620711586,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-5886",
                "departure": "12:30",
                "lat": 27.949087617001844,
                "lng": 76.95138288637587,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-5736",
                "departure": "13:00",
                "lat": 27.570832303184602,
                "lng": 76.26115392032318,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-4193",
                "departure": "14:00",
                "lat": 29.121824015103947,
                "lng": 75.58680978265679,
                "currentNextStop": "Jatoli"
            },
            {
                "number": "HR-PA-5190",
                "departure": "14:30",
                "lat": 28.74115488207942,
                "lng": 75.7534579724261,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-8384",
                "departure": "15:00",
                "lat": 29.152250082240613,
                "lng": 77.0158259304807,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-1523",
                "departure": "15:00",
                "lat": 27.92348694320734,
                "lng": 76.92357601123378,
                "currentNextStop": "Asavata"
            },
            {
                "number": "HR-PA-9815",
                "departure": "15:30",
                "lat": 29.325730716139006,
                "lng": 76.47881232036711,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-3903",
                "departure": "16:00",
                "lat": 27.87912610111656,
                "lng": 75.88104875651118,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-6873",
                "departure": "16:30",
                "lat": 27.65819704898313,
                "lng": 77.21575651384406,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-4595",
                "departure": "17:00",
                "lat": 28.253918138676124,
                "lng": 75.91473035871695,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-2772",
                "departure": "17:00",
                "lat": 28.753488934652356,
                "lng": 76.96055296893057,
                "currentNextStop": "Badoli"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Nuh",
        "via": [
            "Mindkola"
        ],
        "buses": [
            {
                "number": "HR-PA-2486",
                "departure": "09:00",
                "lat": 28.898534331204303,
                "lng": 75.60095443358918,
                "currentNextStop": "Mindkola"
            },
            {
                "number": "HR-PA-1204",
                "departure": "09:30",
                "lat": 29.375765794168576,
                "lng": 77.32091691789387,
                "currentNextStop": "Mindkola"
            },
            {
                "number": "HR-PA-4948",
                "departure": "12:00",
                "lat": 28.62628150862722,
                "lng": 76.97287711220952,
                "currentNextStop": "Mindkola"
            },
            {
                "number": "HR-PA-9453",
                "departure": "13:00",
                "lat": 27.968440881936854,
                "lng": 76.08338916410432,
                "currentNextStop": "Mindkola"
            },
            {
                "number": "HR-PA-5161",
                "departure": "14:00",
                "lat": 27.740467808292586,
                "lng": 77.42887362477653,
                "currentNextStop": "Mindkola"
            },
            {
                "number": "HR-PA-4738",
                "departure": "15:00",
                "lat": 27.885099573042773,
                "lng": 76.80663179990921,
                "currentNextStop": "Mindkola"
            },
            {
                "number": "HR-PA-3767",
                "departure": "16:30",
                "lat": 29.464062469902057,
                "lng": 76.73028162927842,
                "currentNextStop": "Mindkola"
            },
            {
                "number": "HR-PA-5347",
                "departure": "17:00",
                "lat": 29.399148961321306,
                "lng": 77.3449085695711,
                "currentNextStop": "Mindkola"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Rewari",
        "via": [
            "Sohna",
            "Taoru",
            "Gurugram"
        ],
        "buses": [
            {
                "number": "HR-PA-1348",
                "departure": "11:00",
                "lat": 28.893649898167535,
                "lng": 76.04828095217378,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-6069",
                "departure": "11:00",
                "lat": 29.292351482618244,
                "lng": 76.07863598997895,
                "currentNextStop": "Taoru"
            },
            {
                "number": "HR-PA-3049",
                "departure": "17:00",
                "lat": 28.114991961877607,
                "lng": 77.04040853851225,
                "currentNextStop": "Taoru"
            },
            {
                "number": "HR-PA-3469",
                "departure": "17:00",
                "lat": 28.632040757259823,
                "lng": 76.87271224807716,
                "currentNextStop": "Gurugram"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Dharuhera",
        "via": [
            "Sohna"
        ],
        "buses": [
            {
                "number": "HR-HR-2169",
                "departure": "05:30",
                "lat": 27.8619521346153,
                "lng": 76.89251225923007,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3521",
                "departure": "05:40",
                "lat": 29.05656413986089,
                "lng": 76.0433844970739,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8148",
                "departure": "05:50",
                "lat": 27.655132201554117,
                "lng": 77.333055066072,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6576",
                "departure": "06:00",
                "lat": 27.729902365547193,
                "lng": 76.97255307394698,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8960",
                "departure": "06:10",
                "lat": 28.988769740436368,
                "lng": 76.50612279414976,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4832",
                "departure": "06:20",
                "lat": 29.29236198342916,
                "lng": 77.07806283275711,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8098",
                "departure": "06:30",
                "lat": 27.620717301413656,
                "lng": 76.75260624918315,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9267",
                "departure": "06:40",
                "lat": 28.784167750865066,
                "lng": 77.47488062432697,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4461",
                "departure": "06:50",
                "lat": 28.278901574255027,
                "lng": 75.58525754062997,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4124",
                "departure": "07:00",
                "lat": 28.557485779214698,
                "lng": 76.37045876768882,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3337",
                "departure": "07:10",
                "lat": 28.024528367628456,
                "lng": 75.64405133124488,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3285",
                "departure": "07:20",
                "lat": 27.736243081566347,
                "lng": 76.21816468687904,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9744",
                "departure": "07:30",
                "lat": 27.682518173062242,
                "lng": 76.52362142213822,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9595",
                "departure": "07:40",
                "lat": 28.68644926011888,
                "lng": 75.76874143049892,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5201",
                "departure": "07:50",
                "lat": 29.323919471892232,
                "lng": 77.14210970398189,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4346",
                "departure": "08:00",
                "lat": 27.793815769809036,
                "lng": 75.50550090718255,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3175",
                "departure": "08:10",
                "lat": 27.792798780075746,
                "lng": 77.29367438414008,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1997",
                "departure": "08:20",
                "lat": 28.03626316536225,
                "lng": 75.53610190408749,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1735",
                "departure": "08:30",
                "lat": 29.127537429477623,
                "lng": 76.46819227871669,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5646",
                "departure": "08:40",
                "lat": 28.816483578896854,
                "lng": 76.61727014525317,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9626",
                "departure": "08:50",
                "lat": 28.62644622689442,
                "lng": 76.88631005980126,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6542",
                "departure": "09:00",
                "lat": 29.450606783366585,
                "lng": 77.22720044209854,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-2888",
                "departure": "09:10",
                "lat": 27.59161588837976,
                "lng": 76.29005035308532,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4166",
                "departure": "09:20",
                "lat": 27.68046454355634,
                "lng": 77.2642277896814,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4125",
                "departure": "09:30",
                "lat": 27.901431450937842,
                "lng": 76.56172941288844,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1096",
                "departure": "09:40",
                "lat": 28.972920233079893,
                "lng": 76.84109284531661,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5344",
                "departure": "09:50",
                "lat": 29.04626562242863,
                "lng": 77.0295428016123,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-7470",
                "departure": "10:00",
                "lat": 28.2131254975927,
                "lng": 76.2215115419406,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6772",
                "departure": "10:10",
                "lat": 27.73138806779133,
                "lng": 77.4338093531952,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6465",
                "departure": "10:20",
                "lat": 28.317018751445065,
                "lng": 77.04461412723158,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4945",
                "departure": "10:30",
                "lat": 27.94839323768366,
                "lng": 76.05470873259563,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6456",
                "departure": "10:40",
                "lat": 28.525866835831966,
                "lng": 75.58315278854867,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-3112",
                "departure": "10:50",
                "lat": 29.444938136505435,
                "lng": 75.75521704954882,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-7320",
                "departure": "11:00",
                "lat": 28.889948400243195,
                "lng": 76.3996242145344,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3543",
                "departure": "11:10",
                "lat": 29.301687447244774,
                "lng": 76.04780791034071,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1405",
                "departure": "11:20",
                "lat": 28.920406096002804,
                "lng": 75.90426219810449,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8844",
                "departure": "11:30",
                "lat": 27.90863200354392,
                "lng": 76.51703367500355,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5140",
                "departure": "11:40",
                "lat": 28.98296863794042,
                "lng": 76.90627014271092,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9824",
                "departure": "11:50",
                "lat": 29.355742241717767,
                "lng": 75.67419099880041,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9165",
                "departure": "12:00",
                "lat": 29.37101103501836,
                "lng": 75.51710105412803,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8709",
                "departure": "12:10",
                "lat": 28.486977256077743,
                "lng": 77.07357917395917,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-2092",
                "departure": "12:20",
                "lat": 29.24678636521279,
                "lng": 76.27422705629891,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8417",
                "departure": "12:30",
                "lat": 27.629141481012624,
                "lng": 77.45151882963135,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1423",
                "departure": "12:40",
                "lat": 29.252619525016904,
                "lng": 76.27115405996908,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5038",
                "departure": "12:50",
                "lat": 27.81307011141684,
                "lng": 77.0054377564224,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-7360",
                "departure": "13:00",
                "lat": 29.264684101314295,
                "lng": 75.68579799193193,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-4976",
                "departure": "13:10",
                "lat": 28.722538227844538,
                "lng": 76.16472785961146,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5541",
                "departure": "13:20",
                "lat": 27.657360017304004,
                "lng": 75.83718150689715,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9649",
                "departure": "13:30",
                "lat": 27.900670035202488,
                "lng": 75.50669783874794,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-7798",
                "departure": "13:40",
                "lat": 29.34551577038469,
                "lng": 75.68144994450886,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-7075",
                "departure": "13:50",
                "lat": 28.0311224386776,
                "lng": 75.99287362418956,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3228",
                "departure": "14:00",
                "lat": 27.743423729548244,
                "lng": 77.12298701700222,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-5927",
                "departure": "14:10",
                "lat": 28.298535143661535,
                "lng": 77.39887001469688,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5748",
                "departure": "14:20",
                "lat": 27.84818395279988,
                "lng": 76.85394240061079,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6811",
                "departure": "14:30",
                "lat": 29.216692168011857,
                "lng": 76.80810972445632,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5321",
                "departure": "14:40",
                "lat": 28.7859440977005,
                "lng": 76.02651467646525,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8141",
                "departure": "14:50",
                "lat": 28.269284466483136,
                "lng": 76.17058038387854,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9163",
                "departure": "15:00",
                "lat": 28.867974775843305,
                "lng": 76.33813480695994,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4746",
                "departure": "15:10",
                "lat": 28.06005865933576,
                "lng": 77.3500670808534,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-7107",
                "departure": "15:20",
                "lat": 27.545519221769844,
                "lng": 76.63378782899017,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5837",
                "departure": "15:30",
                "lat": 29.3074162005058,
                "lng": 77.46044339628031,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4799",
                "departure": "15:40",
                "lat": 27.615154646593446,
                "lng": 75.79587704638291,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9237",
                "departure": "15:50",
                "lat": 29.40456324469134,
                "lng": 77.49593017146525,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-5980",
                "departure": "16:00",
                "lat": 28.64280292447069,
                "lng": 75.79767971668922,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-7449",
                "departure": "16:10",
                "lat": 28.754551457219556,
                "lng": 76.88915101269824,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-2083",
                "departure": "16:20",
                "lat": 29.34441954180136,
                "lng": 77.2058372875891,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8350",
                "departure": "16:30",
                "lat": 29.429918762560845,
                "lng": 75.74835448884663,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4284",
                "departure": "16:40",
                "lat": 29.083057768651987,
                "lng": 75.83696692894493,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-PA-7179",
                "departure": "16:50",
                "lat": 29.430456507934554,
                "lng": 76.84848450520644,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9562",
                "departure": "17:00",
                "lat": 28.287358101340907,
                "lng": 76.0101031866496,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-2826",
                "departure": "17:10",
                "lat": 27.885274711918218,
                "lng": 76.23798235956762,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-2253",
                "departure": "17:20",
                "lat": 28.36396266824194,
                "lng": 76.16902186774209,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-7365",
                "departure": "17:30",
                "lat": 29.08474449298059,
                "lng": 76.25127175449201,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3544",
                "departure": "17:40",
                "lat": 29.318318069714596,
                "lng": 76.335744092335,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-9946",
                "departure": "17:50",
                "lat": 27.866159374223095,
                "lng": 77.06169988892404,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6394",
                "departure": "18:00",
                "lat": 28.80857657821247,
                "lng": 76.74711957729086,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1195",
                "departure": "18:10",
                "lat": 27.986020002537565,
                "lng": 75.6670954663018,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-8204",
                "departure": "18:20",
                "lat": 28.79945170865127,
                "lng": 76.04537324556867,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6123",
                "departure": "18:30",
                "lat": 29.322763976778656,
                "lng": 77.08748881877409,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1022",
                "departure": "18:40",
                "lat": 28.37666099858179,
                "lng": 76.2488413297582,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6569",
                "departure": "18:50",
                "lat": 27.609004449335576,
                "lng": 76.25195131892993,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1412",
                "departure": "19:00",
                "lat": 28.808092546579765,
                "lng": 77.13372409139507,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-6401",
                "departure": "19:10",
                "lat": 28.574595631300223,
                "lng": 76.12367424368684,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-4915",
                "departure": "19:20",
                "lat": 29.298814004953986,
                "lng": 76.32792899068602,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-2003",
                "departure": "19:30",
                "lat": 28.33205273742201,
                "lng": 76.9353813544825,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-1951",
                "departure": "19:40",
                "lat": 29.343041963278903,
                "lng": 77.22411040615786,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3382",
                "departure": "19:50",
                "lat": 27.666209111163653,
                "lng": 76.81490635760808,
                "currentNextStop": "Sohna"
            },
            {
                "number": "HR-HR-3954",
                "departure": "20:00",
                "lat": 28.563909877483937,
                "lng": 76.62266882098086,
                "currentNextStop": "Sohna"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Hodal",
        "via": [
            "Mitrol"
        ],
        "buses": [
            {
                "number": "HR-PA-9243",
                "departure": "15:30",
                "lat": 28.44122198010421,
                "lng": 77.23138149045809,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-7890",
                "departure": "16:00",
                "lat": 28.8111724198761,
                "lng": 75.99669846495173,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-9327",
                "departure": "17:00",
                "lat": 27.67118424796539,
                "lng": 75.61885332131286,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-3325",
                "departure": "17:10",
                "lat": 29.13999524433045,
                "lng": 77.18650132798244,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-9568",
                "departure": "17:20",
                "lat": 28.051961513944033,
                "lng": 77.37956291952322,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-4495",
                "departure": "17:30",
                "lat": 29.479359252982164,
                "lng": 76.53813960665767,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-9445",
                "departure": "18:00",
                "lat": 27.961730077687776,
                "lng": 76.65191205625753,
                "currentNextStop": "Mitrol"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Utawar",
        "via": [
            "Hathin"
        ],
        "buses": [
            {
                "number": "HR-PA-3304",
                "departure": "08:00",
                "lat": 28.90744481128264,
                "lng": 75.55643175781185,
                "currentNextStop": "Hathin"
            },
            {
                "number": "HR-PA-2750",
                "departure": "13:00",
                "lat": 28.184545607693384,
                "lng": 75.57138691790277,
                "currentNextStop": "Hathin"
            },
            {
                "number": "HR-PA-1241",
                "departure": "17:00",
                "lat": 28.501807585331086,
                "lng": 76.87335614214403,
                "currentNextStop": "Hathin"
            },
            {
                "number": "HR-PA-5562",
                "departure": "18:00",
                "lat": 28.13884866218633,
                "lng": 77.04797269975242,
                "currentNextStop": "Hathin"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Hathin",
        "via": [
            "Durgapur"
        ],
        "buses": [
            {
                "number": "HR-PA-1830",
                "departure": "18:10",
                "lat": 28.562191328466117,
                "lng": 75.75583879734903,
                "currentNextStop": "Durgapur"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Gurvari",
        "via": [
            "Kithwari"
        ],
        "buses": [
            {
                "number": "HR-PA-4826",
                "departure": "08:00",
                "lat": 27.84818229169585,
                "lng": 75.57309205188386,
                "currentNextStop": "Kithwari"
            },
            {
                "number": "HR-PA-4258",
                "departure": "14:30",
                "lat": 27.92716536237663,
                "lng": 76.05698017523257,
                "currentNextStop": "Kithwari"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Mohna",
        "via": [
            "Alalpur"
        ],
        "buses": [
            {
                "number": "HR-PA-7137",
                "departure": "15:00",
                "lat": 28.099037638021144,
                "lng": 76.58927879607292,
                "currentNextStop": "Alalpur"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Narnoul",
        "via": [
            "Taoru"
        ],
        "buses": [
            {
                "number": "HR-PA-4189",
                "departure": "Rewari\"",
                "lat": 28.921105922115462,
                "lng": 75.83913845215721,
                "currentNextStop": "Taoru"
            },
            {
                "number": "HR-PA-3044",
                "departure": "Rewari\"",
                "lat": 27.654117110153443,
                "lng": 76.34525186352751,
                "currentNextStop": "Taoru"
            }
        ]
    },
    {
        "source": "Hassanpur",
        "dest": "Palwal",
        "via": [
            "Dhighot",
            "Kyaroli",
            "Jatoli",
            "Badoli"
        ],
        "buses": [
            {
                "number": "HR-PA-1337",
                "departure": "03:40",
                "lat": 28.74105143122755,
                "lng": 76.21421952188909,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-1663",
                "departure": "05:00",
                "lat": 29.166588214087337,
                "lng": 76.00034607176084,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-2970",
                "departure": "05:30",
                "lat": 27.772357548456895,
                "lng": 76.56603302307704,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-5660",
                "departure": "05:45",
                "lat": 27.98152761288701,
                "lng": 77.19412264409951,
                "currentNextStop": "Kyaroli"
            },
            {
                "number": "HR-PA-2000",
                "departure": "06:00",
                "lat": 29.074702036689864,
                "lng": 76.97937188357457,
                "currentNextStop": "Jatoli"
            },
            {
                "number": "HR-PA-2573",
                "departure": "06:30",
                "lat": 29.328395243341564,
                "lng": 77.25357416899764,
                "currentNextStop": "Badoli"
            },
            {
                "number": "HR-PA-2371",
                "departure": "07:00",
                "lat": 28.120686421144175,
                "lng": 77.46370090808854,
                "currentNextStop": "Badoli"
            },
            {
                "number": "HR-PA-5734",
                "departure": "07:15",
                "lat": 28.654314262984375,
                "lng": 77.18374485049041,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-8894",
                "departure": "07:30",
                "lat": 27.859046722754346,
                "lng": 76.73269994621027,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-5565",
                "departure": "08:00",
                "lat": 28.544745111532503,
                "lng": 75.65523102109562,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-3803",
                "departure": "08:30",
                "lat": 28.12145068115648,
                "lng": 76.28342327889077,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-6790",
                "departure": "08:45",
                "lat": 28.39658110050202,
                "lng": 76.43410220916891,
                "currentNextStop": "Kyaroli"
            },
            {
                "number": "HR-PA-8579",
                "departure": "09:00",
                "lat": 29.465259398817615,
                "lng": 75.86189842436347,
                "currentNextStop": "Jatoli"
            },
            {
                "number": "HR-PA-6956",
                "departure": "09:30",
                "lat": 28.894843151475744,
                "lng": 76.58077873445598,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-8332",
                "departure": "10:00",
                "lat": 27.801140900987168,
                "lng": 75.72551796843601,
                "currentNextStop": "Badoli"
            },
            {
                "number": "HR-PA-1575",
                "departure": "11:00",
                "lat": 29.250451045578053,
                "lng": 76.69236100589957,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-6094",
                "departure": "12:00",
                "lat": 27.90951758261526,
                "lng": 75.59402147730712,
                "currentNextStop": "Kyaroli"
            },
            {
                "number": "HR-PA-6198",
                "departure": "12:30",
                "lat": 29.21846443800685,
                "lng": 76.69166632056678,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-8157",
                "departure": "13:00",
                "lat": 29.039790054822504,
                "lng": 76.84788385221717,
                "currentNextStop": "Badoli"
            },
            {
                "number": "HR-PA-1083",
                "departure": "13:30",
                "lat": 28.886511593705347,
                "lng": 75.80884899624093,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-7934",
                "departure": "14:00",
                "lat": 27.81000155686015,
                "lng": 76.81188089165134,
                "currentNextStop": "Dhighot"
            },
            {
                "number": "HR-PA-8451",
                "departure": "15:30",
                "lat": 29.480449327643683,
                "lng": 76.24958382686097,
                "currentNextStop": "Jatoli"
            },
            {
                "number": "HR-PA-5644",
                "departure": "16:00",
                "lat": 28.231321221652856,
                "lng": 75.79530739438391,
                "currentNextStop": "Dhighot"
            }
        ]
    },
    {
        "source": "Hassanpur",
        "dest": "Ballabgarh",
        "via": [
            "Dhighot"
        ],
        "buses": [
            {
                "number": "HR-PA-8526",
                "departure": "05:00",
                "lat": 27.802216490246575,
                "lng": 77.31945659996434,
                "currentNextStop": "Dhighot"
            }
        ]
    },
    {
        "source": "Hodal",
        "dest": "Palwal",
        "via": [
            "Mitrol"
        ],
        "buses": [
            {
                "number": "HR-PA-2448",
                "departure": "04:20",
                "lat": 29.428962758956168,
                "lng": 77.07423832113847,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-6193",
                "departure": "05:20",
                "lat": 28.862124193822147,
                "lng": 76.78496422768056,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-7241",
                "departure": "07:00",
                "lat": 27.5276003093263,
                "lng": 76.1726248004558,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-4640",
                "departure": "07:30",
                "lat": 28.60439341961026,
                "lng": 76.69265304736139,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-4703",
                "departure": "08:00",
                "lat": 29.460900793786337,
                "lng": 77.05932219722271,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-1295",
                "departure": "08:15",
                "lat": 28.995929584398876,
                "lng": 76.73644951854367,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-7780",
                "departure": "08:30",
                "lat": 29.159017930519326,
                "lng": 75.51348163674147,
                "currentNextStop": "Mitrol"
            },
            {
                "number": "HR-PA-1368",
                "departure": "09:00",
                "lat": 28.093760080411258,
                "lng": 76.56675715645824,
                "currentNextStop": "Mitrol"
            }
        ]
    },
    {
        "source": "Hodal",
        "dest": "Ballabgarh",
        "via": [
            "Mitrol"
        ],
        "buses": [
            {
                "number": "HR-PA-5733",
                "departure": "08:15",
                "lat": 28.93365233548032,
                "lng": 76.48111350526037,
                "currentNextStop": "Mitrol"
            }
        ]
    },
    {
        "source": "Palwal",
        "dest": "Pingava",
        "via": [
            "Hathin"
        ],
        "buses": [
            {
                "number": "HR-PA-1952",
                "departure": "08:30",
                "lat": 29.491086148056855,
                "lng": 75.72870897551269,
                "currentNextStop": "Hathin"
            },
            {
                "number": "HR-PA-3303",
                "departure": "12:30",
                "lat": 28.637936068150925,
                "lng": 76.88216123056853,
                "currentNextStop": "Hathin"
            },
            {
                "number": "HR-PA-7969",
                "departure": "15:00",
                "lat": 27.83838757684354,
                "lng": 75.70375203249915,
                "currentNextStop": "Hathin"
            },
            {
                "number": "HR-PA-2736",
                "departure": "15:30",
                "lat": 27.657645761384543,
                "lng": 75.8135666834194,
                "currentNextStop": "Hathin"
            },
            {
                "number": "HR-PA-7336",
                "departure": "17:00",
                "lat": 28.514058379159145,
                "lng": 76.91318667068708,
                "currentNextStop": "Hathin"
            }
        ]
    }
];

function getAdditionalRoutes() {
    const busData = [
        { from: 'Chandigarh', to: 'Hisar', via: 'Kaithal', num: 'HR68B-3347', dep: '05:30', gps: 'GPS-0001', depot: 'Chandigarh Depot' },
        { from: 'Gurgaon', to: 'Rohtak', via: 'Jhajjar', num: 'HR55E-2199', dep: '06:15', gps: 'GPS-0002', depot: 'Gurgaon Depot' },
        { from: 'Hisar', to: 'Bhiwani', via: 'Barwala', num: 'HR20E-4411', dep: '07:10', gps: 'GPS-0003', depot: 'Hisar Depot' },
        { from: 'Ambala', to: 'Delhi Kashmiri Gate', via: 'Panipat', num: 'HR01A-5093', dep: '07:40', gps: 'GPS-0004', depot: 'Ambala Depot' },
        { from: 'Sonipat', to: 'Chandigarh', via: 'Karnal', num: 'HR10C-7712', dep: '08:00', gps: 'GPS-0005', depot: 'Sonipat Depot' },
        { from: 'Rohtak', to: 'Gurgaon', via: 'Bahadurgarh', num: 'HR12B-9034', dep: '08:30', gps: 'GPS-0006', depot: 'Rohtak Depot' },
        { from: 'Kurukshetra', to: 'Delhi Anand Vihar', via: 'Panipat', num: 'HR07D-6612', dep: '09:20', gps: 'GPS-0007', depot: 'Kurukshetra Depot' },
        { from: 'Faridabad', to: 'Palwal', via: 'Sohna', num: 'HR38F-8421', dep: '10:00', gps: 'GPS-0008', depot: 'Faridabad Depot' },
        { from: 'Rewari', to: 'Delhi Sarai Kale Khan', via: 'Dharuhera', num: 'HR36D-4421', dep: '10:30', gps: 'GPS-0009', depot: 'Rewari Depot' },
        { from: 'Panipat', to: 'Chandigarh', via: 'Karnal', num: 'HR06B-1193', dep: '11:00', gps: 'GPS-0010', depot: 'Panipat Depot' },
        { from: 'Bhiwani', to: 'Hisar', via: 'Siwani', num: 'HR16A-7142', dep: '11:20', gps: 'GPS-0011', depot: 'Bhiwani Depot' },
        { from: 'Jind', to: 'Delhi Anand Vihar', via: 'Panipat', num: 'HR31C-4922', dep: '12:05', gps: 'GPS-0012', depot: 'Jind Depot' },
        { from: 'Sirsa', to: 'Chandigarh', via: 'Fatehabad', num: 'HR44D-8813', dep: '12:50', gps: 'GPS-0013', depot: 'Sirsa Depot' },
        { from: 'Rohtak', to: 'Hisar', via: 'Meham', num: 'HR12F-2218', dep: '13:15', gps: 'GPS-0014', depot: 'Rohtak Depot' },
        { from: 'Gurgaon', to: 'Faridabad', via: 'Sohna', num: 'HR55E-7019', dep: '13:40', gps: 'GPS-0015', depot: 'Gurgaon Depot' },
        { from: 'Faridabad', to: 'Palwal', via: 'Ballabhgarh', num: 'HR38C-5510', dep: '14:00', gps: 'GPS-0016', depot: 'Faridabad Depot' },
        { from: 'Ambala', to: 'Delhi Kashmiri Gate', via: 'Panipat', num: 'HR01D-9330', dep: '14:50', gps: 'GPS-0017', depot: 'Ambala Depot' },
        { from: 'Chandigarh', to: 'Sonipat', via: 'Karnal', num: 'HR68B-3091', dep: '15:20', gps: 'GPS-0018', depot: 'Chandigarh Depot' },
        { from: 'Karnal', to: 'Chandigarh', via: 'Kurukshetra', num: 'HR05C-2266', dep: '15:55', gps: 'GPS-0019', depot: 'Karnal Depot' },
        { from: 'Yamunanagar', to: 'Dehradun', via: 'Saharanpur', num: 'HR58A-4144', dep: '16:10', gps: 'GPS-0020', depot: 'Yamunanagar Depot' },
        { from: 'Kurukshetra', to: 'Delhi Anand Vihar', via: 'Panipat', num: 'HR07B-1311', dep: '16:40', gps: 'GPS-0021', depot: 'Kurukshetra Depot' },
        { from: 'Rewari', to: 'Rohtak', via: 'Jhajjar', num: 'HR36E-7811', dep: '17:05', gps: 'GPS-0022', depot: 'Rewari Depot' },
        { from: 'Palwal', to: 'Faridabad', via: 'Ballabhgarh', num: 'HR50C-2211', dep: '17:45', gps: 'GPS-0023', depot: 'Palwal Depot' },
        { from: 'Narnaul', to: 'Rewari', via: 'Ateli', num: 'HR34B-6612', dep: '18:10', gps: 'GPS-0024', depot: 'Narnaul Depot' },
        { from: 'Mahendragarh', to: 'Hisar', via: 'Narnaul', num: 'HR47A-5090', dep: '18:40', gps: 'GPS-0025', depot: 'Mahendragarh Depot' },
        { from: 'Hisar', to: 'Delhi Sarai Kale Khan', via: 'Rohtak', num: 'HR20D-3288', dep: '19:20', gps: 'GPS-0026', depot: 'Hisar Depot' },
        { from: 'Fatehabad', to: 'Chandigarh', via: 'Sirsa', num: 'HR62A-1103', dep: '19:55', gps: 'GPS-0027', depot: 'Fatehabad Depot' },
        { from: 'Panchkula', to: 'Ambala', via: 'Chandigarh', num: 'HR68A-7114', dep: '20:30', gps: 'GPS-0028', depot: 'Panchkula Depot' },
        { from: 'Kaithal', to: 'Delhi Kashmiri Gate', via: 'Panipat', num: 'HR32B-9911', dep: '21:15', gps: 'GPS-0029', depot: 'Kaithal Depot' },
        { from: 'Sonipat', to: 'Chandigarh', via: 'Karnal', num: 'HR10C-7719', dep: '22:05', gps: 'GPS-0030', depot: 'Sonipat Depot' },
        { from: 'Gurgaon', to: 'Jaipur', via: 'Dharuhera', num: 'HR55G-9110', dep: '22:45', gps: 'GPS-0031', depot: 'Gurgaon Depot' },
        { from: 'Panipat', to: 'Ambala', via: 'Karnal', num: 'HR06D-8722', dep: '23:10', gps: 'GPS-0032', depot: 'Panipat Depot' },
        { from: 'Rohtak', to: 'Delhi Sarai Kale Khan', via: 'Bahadurgarh', num: 'HR12A-2190', dep: '23:40', gps: 'GPS-0033', depot: 'Rohtak Depot' },
        { from: 'Ambala', to: 'Chandigarh', via: 'Panchkula', num: 'HR01F-1711', dep: '00:20', gps: 'GPS-0034', depot: 'Ambala Depot' },
        { from: 'Karnal', to: 'Panipat', via: 'Gharaunda', num: 'HR05B-4030', dep: '01:05', gps: 'GPS-0035', depot: 'Karnal Depot' },
        { from: 'Kurukshetra', to: 'Chandigarh', via: 'Ambala', num: 'HR07A-7788', dep: '02:00', gps: 'GPS-0036', depot: 'Kurukshetra Depot' },
        { from: 'Gurgaon', to: 'Hisar', via: 'Jhajjar', num: 'HR55H-4405', dep: '02:40', gps: 'GPS-0037', depot: 'Gurgaon Depot' },
        { from: 'Faridabad', to: 'Gurugram', via: 'Sohna', num: 'HR38E-3314', dep: '03:15', gps: 'GPS-0038', depot: 'Faridabad Depot' },
        { from: 'Chandigarh', to: 'Delhi Kashmiri Gate', via: 'Karnal', num: 'HR68A-9115', dep: '03:55', gps: 'GPS-0039', depot: 'Chandigarh Depot' },
        { from: 'Hisar', to: 'Sirsa', via: 'Fatehabad', num: 'HR20F-5511', dep: '04:30', gps: 'GPS-0040', depot: 'Hisar Depot' },
        { from: 'Sirsa', to: 'Hisar', via: 'Fatehabad', num: 'HR44C-6603', dep: '05:10', gps: 'GPS-0041', depot: 'Sirsa Depot' },
        { from: 'Narnaul', to: 'Rewari', via: 'Ateli', num: 'HR34D-7720', dep: '05:40', gps: 'GPS-0042', depot: 'Narnaul Depot' },
        { from: 'Bahadurgarh', to: 'Delhi Sarai Kale Khan', via: 'Najafgarh', num: 'HR13A-9090', dep: '06:20', gps: 'GPS-0043', depot: 'Bahadurgarh Depot' },
        { from: 'Jhajjar', to: 'Rohtak', via: 'Kalanaur', num: 'HR14C-4408', dep: '06:50', gps: 'GPS-0044', depot: 'Jhajjar Depot' },
        { from: 'Palwal', to: 'Gurgaon', via: 'Sohna', num: 'HR50A-7117', dep: '07:25', gps: 'GPS-0045', depot: 'Palwal Depot' },
        { from: 'Panipat', to: 'Delhi Anand Vihar', via: 'Sonipat', num: 'HR06F-5513', dep: '08:00', gps: 'GPS-0046', depot: 'Panipat Depot' }
    ];

    return busData.map(bus => {
        const fromCoords = CITY_COORDS[bus.from] || { lat: 0, lng: 0 };
        return {
            source: bus.from,
            dest: bus.to,
            via: [bus.via],
            buses: [
                {
                    number: bus.num,
                    departure: bus.dep,
                    lat: fromCoords.lat,
                    lng: fromCoords.lng,
                    currentNextStop: bus.via,
                    gpsId: bus.gps,
                    depot: bus.depot
                }
            ]
        };
    });
}
