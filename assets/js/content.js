window.PITA = {
  "plans": [
    {
      "id": "vsp10",
      "size": 8,
      "start": [
        240,
        240
      ],
      "stride": 32,
      "steps": [
        "L",
        "L",
        "U",
        "L",
        "U",
        "L",
        "U",
        "U",
        "U"
      ],
      "family": "FrozenLake",
      "image": "assets/planning/vsp10.png",
      "output": "assets/planning/vsp10-output.png"
    },
    {
      "id": "vsp7",
      "size": 7,
      "start": [
        64,
        32
      ],
      "stride": 32,
      "steps": [
        "D",
        "D",
        "R",
        "R",
        "D",
        "D",
        "D",
        "R",
        "R"
      ],
      "family": "FrozenLake",
      "image": "assets/planning/vsp7.png"
    },
    {
      "id": "vsp4",
      "size": 7,
      "start": [
        128,
        64
      ],
      "stride": 32,
      "steps": [
        "U",
        "R",
        "R",
        "D",
        "D",
        "R"
      ],
      "family": "FrozenLake",
      "image": "assets/planning/vsp4.png"
    },
    {
      "id": "vsp9",
      "size": 8,
      "start": [
        176,
        16
      ],
      "stride": 32,
      "steps": [
        "L",
        "D",
        "L",
        "L",
        "L",
        "L",
        "D",
        "D",
        "D"
      ],
      "family": "FrozenLake",
      "image": "assets/planning/vsp9.png"
    },
    {
      "id": "jmaze14",
      "size": 7,
      "start": [
        88,
        184
      ],
      "stride": 32,
      "steps": [
        "U",
        "U",
        "R",
        "U",
        "L",
        "U",
        "R",
        "U",
        "L",
        "L",
        "L",
        "D",
        "D",
        "R",
        "D"
      ],
      "family": "Joint Maze",
      "image": "assets/planning/jmaze14.png"
    },
    {
      "id": "jmaze15",
      "size": 5,
      "start": [
        152,
        184
      ],
      "stride": 32,
      "steps": [
        "L",
        "L",
        "L",
        "U",
        "U",
        "R",
        "U",
        "R",
        "D",
        "R"
      ],
      "family": "Joint Maze",
      "image": "assets/planning/jmaze15.png"
    },
    {
      "id": "jmaze7",
      "size": 6,
      "start": [
        104,
        40
      ],
      "stride": 32,
      "steps": [
        "L",
        "L",
        "D",
        "D",
        "R",
        "D",
        "L"
      ],
      "family": "Joint Maze",
      "image": "assets/planning/jmaze7.png"
    },
    {
      "id": "jmaze0",
      "size": 5,
      "start": [
        56,
        152
      ],
      "stride": 32,
      "steps": [
        "U",
        "U",
        "U",
        "R",
        "R",
        "D"
      ],
      "family": "Joint Maze",
      "image": "assets/planning/jmaze0.png"
    },
    {
      "id": "jmaze3",
      "size": 5,
      "start": [
        184,
        56
      ],
      "stride": 32,
      "steps": [
        "D",
        "L",
        "L",
        "L",
        "U",
        "L",
        "D",
        "D",
        "R",
        "R"
      ],
      "family": "Joint Maze",
      "image": "assets/planning/jmaze3.png"
    }
  ],
  "gallery": [
    {
      "name": "Golden hour",
      "size": 384,
      "url": "assets/generation/golden-hour.png"
    },
    {
      "name": "Mount Fuji",
      "size": 384,
      "url": "assets/generation/mount-fuji.png"
    },
    {
      "name": "Tortoise teapot",
      "size": 384,
      "url": "assets/generation/tortoise-teapot.png"
    },
    {
      "name": "Paper hummingbird",
      "size": 384,
      "url": "assets/generation/paper-hummingbird.png"
    },
    {
      "name": "A city in paper",
      "size": 384,
      "url": "assets/generation/a-city-in-paper.png"
    },
    {
      "name": "Lighthouse at night",
      "size": 384,
      "url": "assets/generation/lighthouse-at-night.png"
    }
  ],
  "edits": [
    {
      "url": "assets/editing/print-input.png",
      "title": "Print",
      "label": "Replace the mirror with a print of Mount Fuji.",
      "short": "Mount Fuji",
      "result": "assets/editing/print-result.png"
    },
    {
      "title": "Rose",
      "url": "assets/editing/rose-input.png",
      "label": "Replace the top white flower with a pink rose.",
      "short": "Pink rose",
      "result": "assets/editing/rose-result.png"
    },
    {
      "url": "assets/understanding/bandana.png",
      "title": "Puppy",
      "label": "Give the puppy a navy bandana with white polka dots.",
      "short": "Dotted bandana",
      "result": "assets/editing/puppy-result.png"
    },
    {
      "title": "Planter",
      "url": "assets/editing/planter-input.png",
      "label": "Change the pot on the left to white ceramic.",
      "short": "White pot",
      "result": "assets/editing/planter-result.png"
    }
  ],
  "qa": [
    {
      "url": "assets/understanding/hideaway.png",
      "task": "Hideaway",
      "name": "A small dog peeking out from a blue blanket",
      "question": "Describe the main subject of this photo.",
      "answer": "The main subject of this photo is a dog peeking from a blanket."
    },
    {
      "url": "assets/understanding/photographer.png",
      "task": "Photographer",
      "name": "A man using a camera on a tripod",
      "question": "What is shown in this image?",
      "answer": "A man in a suit gazing at a camera on an outdoor tripod."
    },
    {
      "url": "assets/understanding/cube.png",
      "task": "Cube",
      "name": "A hand holding a multicolored puzzle cube",
      "question": "Can you briefly describe the picture?",
      "answer": "A hand holding up a colorful cube block."
    },
    {
      "url": "assets/understanding/bouquet.png",
      "task": "Bouquet",
      "name": "Red rose and small white flowers in a bouquet",
      "question": "Describe the main subject of this photo.",
      "answer": "The main subject of this photo is a red rose bouquet."
    },
    {
      "task": "Bandana",
      "name": "A small dog wearing a white bandana beside a cake",
      "url": "assets/understanding/bandana.png",
      "question": "What is the dog wearing around its neck?",
      "answer": "The dog is wearing a bandana around its neck."
    },
    {
      "url": "assets/understanding/lenses.png",
      "task": "Lenses",
      "name": "Camera lenses on a wooden table",
      "question": "How many lenses are on the table?",
      "answer": "The table has three lenses."
    },
    {
      "url": "assets/understanding/espresso.png",
      "task": "Espresso",
      "name": "Espresso cup and spoon on a saucer",
      "question": "What is beside the cup?",
      "answer": "A spoon is beside the cup."
    },
    {
      "url": "assets/understanding/staircase.png",
      "task": "Staircase",
      "name": "Outdoor wooden staircase in the afternoon sun",
      "question": "What are the stairs made of?",
      "answer": "The stairs are made of wood."
    },
    {
      "url": "assets/understanding/bookshelf.png",
      "task": "Bookshelf",
      "name": "Books leaning together on a sunlit shelf",
      "question": "What is on the shelf?",
      "answer": "The shelf has books on it."
    },
    {
      "url": "assets/understanding/studio.png",
      "task": "Studio",
      "name": "Headphones and camera equipment on a pegboard",
      "question": "What items are hanging on the wall?",
      "answer": "There are headphones on the wall."
    }
  ],
  "resolutions": [
    {
      "name": "Aurora stag",
      "urls": [
        "assets/resolution/aurora-stag-384.png",
        "assets/resolution/aurora-stag-448.png",
        "assets/resolution/aurora-stag-512.png"
      ]
    },
    {
      "name": "Sleeping fox",
      "urls": [
        "assets/resolution/sleeping-fox-384.png",
        "assets/resolution/sleeping-fox-448.png",
        "assets/resolution/sleeping-fox-512.png"
      ]
    },
    {
      "name": "Blue heron",
      "urls": [
        "assets/resolution/blue-heron-384.png",
        "assets/resolution/blue-heron-448.png",
        "assets/resolution/blue-heron-512.png"
      ]
    }
  ]
};
window.PITA_TABLES = [
  [
    "Generation",
    "GenEval and DPG-Bench. NFE counts model evaluations. † marks autoregressive token steps. A dash denotes an unreported score.",
    [
      "Model",
      "GenEval ↑",
      "DPG ↑",
      "Visual encoder",
      "Params",
      "NFE ↓",
      "Single",
      "Two",
      "Count",
      "Color",
      "Position",
      "Attribute"
    ],
    [
      "PITA",
      "0.886",
      "85.38",
      "None",
      "2.1B",
      "25",
      "0.99",
      "0.93",
      "0.82",
      "0.92",
      "0.84",
      "0.81"
    ],
    [
      "JUICE-2B-DINO",
      "0.883",
      "84.38",
      "WebSSL-DINO+RAE",
      "2.1B",
      "50",
      "0.99",
      "0.95",
      "0.81",
      "0.93",
      "0.85",
      "0.78"
    ],
    [
      "JUICE-2B-SigLIP2",
      "0.866",
      "85.22",
      "SigLIP2+RAE",
      "2.1B",
      "50",
      "0.99",
      "0.93",
      "0.78",
      "0.91",
      "0.85",
      "0.73"
    ],
    [
      "SDXL",
      "0.55",
      "74.65",
      "SD-VAE",
      "2.6B",
      "50",
      "0.98",
      "0.74",
      "0.39",
      "0.85",
      "0.15",
      "0.23"
    ],
    [
      "Hunyuan-DiT",
      "0.63",
      "78.87",
      "SD-VAE",
      "1.5B",
      "100",
      "0.97",
      "0.77",
      "0.71",
      "0.88",
      "0.13",
      "0.30"
    ],
    [
      "SD3-Medium",
      "0.62",
      "84.08",
      "SD3-VAE",
      "2.0B",
      "50",
      "0.98",
      "0.74",
      "0.63",
      "0.67",
      "0.34",
      "0.36"
    ],
    [
      "Show-o",
      "0.68",
      "67.27",
      "MAGVIT-v2",
      "1.3B",
      "50",
      "0.98",
      "0.80",
      "0.66",
      "0.84",
      "0.31",
      "0.50"
    ],
    [
      "Janus",
      "0.61",
      "79.68",
      "SigLIP+VQ",
      "1.3B",
      "576†",
      "0.97",
      "0.68",
      "0.30",
      "0.84",
      "0.46",
      "0.42"
    ],
    [
      "JanusFlow",
      "0.63",
      "80.09",
      "SigLIP+VAE",
      "1.3B",
      "60",
      "0.97",
      "0.59",
      "0.45",
      "0.83",
      "0.53",
      "0.42"
    ],
    [
      "Janus-Pro-1B",
      "0.73",
      "82.63",
      "SigLIP+VQ",
      "1.5B",
      "576†",
      "0.98",
      "0.82",
      "0.51",
      "0.89",
      "0.65",
      "0.56"
    ],
    [
      "Harmon",
      "0.76",
      "–",
      "MAR-VAE",
      "1.5B",
      "64",
      "0.99",
      "0.86",
      "0.66",
      "0.85",
      "0.74",
      "0.48"
    ],
    [
      "FUDOKI",
      "0.77",
      "83.63",
      "SigLIP+VQ",
      "1.5B",
      "64",
      "0.96",
      "0.85",
      "0.56",
      "0.88",
      "0.68",
      "0.67"
    ],
    [
      "UniDisc",
      "0.42",
      "–",
      "VQGAN",
      "1.4B",
      "64",
      "0.92",
      "0.47",
      "0.15",
      "0.67",
      "0.13",
      "0.19"
    ],
    [
      "Muddit",
      "0.61",
      "–",
      "Meissonic VQ",
      "1.0B",
      "32",
      "0.98",
      "0.72",
      "0.54",
      "0.82",
      "0.19",
      "0.41"
    ],
    [
      "D-DiT",
      "0.65",
      "–",
      "SD-VAE",
      "2.0B",
      "56",
      "0.97",
      "0.80",
      "0.54",
      "0.76",
      "0.32",
      "0.50"
    ],
    [
      "MF-1",
      "0.821",
      "83.44",
      "SigLIP2+RAE",
      "1.6B",
      "128",
      "0.99",
      "0.92",
      "0.73",
      "0.90",
      "0.81",
      "0.58"
    ]
  ],
  [
    "Understanding",
    "",
    [
      "Model",
      "VQAv2",
      "SQA",
      "POPE",
      "OK-VQA",
      "Visual encoder",
      "Params",
      "MMB",
      "AI2D",
      "MME-P",
      "GQA"
    ],
    [
      "PITA",
      "72.0",
      "81.9",
      "87.6",
      "39.2",
      "None",
      "2.1B",
      "59.3",
      "46.5",
      "1169.1",
      "59.3"
    ],
    [
      "JUICE-2B-DINO",
      "68.8",
      "73.7",
      "82.3",
      "28.7",
      "WebSSL-DINO",
      "2.1B",
      "55.8",
      "31.9",
      "960.2",
      "55.7"
    ],
    [
      "JUICE-2B-SigLIP2",
      "73.1",
      "80.6",
      "84.0",
      "33.9",
      "SigLIP2",
      "2.1B",
      "66.0",
      "34.4",
      "1115.7",
      "58.6"
    ],
    [
      "Show-o",
      "69.4",
      "–",
      "80.0",
      "–",
      "MAGVIT-v2",
      "1.3B",
      "–",
      "–",
      "1097.2",
      "58.0"
    ],
    [
      "Janus",
      "77.3",
      "–",
      "87.0",
      "–",
      "SigLIP",
      "1.3B",
      "69.4",
      "–",
      "1338.0",
      "59.1"
    ],
    [
      "JanusFlow",
      "79.8",
      "–",
      "88.0",
      "–",
      "SigLIP",
      "1.3B",
      "74.9",
      "–",
      "1333.1",
      "60.3"
    ],
    [
      "Janus-Pro-1B",
      "–",
      "–",
      "86.2",
      "–",
      "SigLIP",
      "1.5B",
      "75.5",
      "–",
      "1444.0",
      "59.3"
    ],
    [
      "Show-o2",
      "–",
      "–",
      "83.0",
      "–",
      "3D-VAE+Sig.",
      "1.5B",
      "67.4",
      "69.0",
      "1450.9",
      "60.0"
    ],
    [
      "Harmon",
      "–",
      "–",
      "87.6",
      "–",
      "MAR-VAE",
      "1.5B",
      "65.5",
      "–",
      "1155.0",
      "58.9"
    ],
    [
      "FUDOKI",
      "–",
      "–",
      "86.1",
      "–",
      "SigLIP",
      "1.5B",
      "73.9",
      "–",
      "1485.4",
      "57.6"
    ],
    [
      "Muddit",
      "68.2",
      "–",
      "–",
      "–",
      "Meissonic VQ",
      "1.0B",
      "–",
      "–",
      "–",
      "57.5"
    ],
    [
      "D-DiT",
      "60.1",
      "–",
      "84.0",
      "25.3",
      "SD-VAE",
      "2.0B",
      "–",
      "–",
      "1124.7",
      "59.2"
    ],
    [
      "MF-1",
      "72.6",
      "–",
      "86.1",
      "39.1",
      "SigLIP2",
      "1.6B",
      "67.2",
      "–",
      "–",
      "58.3"
    ]
  ],
  [
    "Efficiency",
    "Default inference settings on NVIDIA H200. Total parameters include auxiliary modules. † indicates autoregressive sampling.",
    [
      "Model",
      "Image time ↓",
      "VQA time ↓",
      "Resolution",
      "Auxiliary ↓",
      "Total ↓",
      "Image NFE",
      "VQA NFE"
    ],
    [
      "PITA 2.1B",
      "1.59 s",
      "373 ms",
      "384²",
      "0.04B",
      "2.22B",
      "25",
      "4"
    ],
    [
      "PITA 665M",
      "1.07 s",
      "243 ms",
      "384²",
      "0.04B",
      "0.70B",
      "25",
      "4"
    ],
    [
      "JUICE-2B-DINO",
      "2.52 s",
      "2429 ms",
      "224²",
      "0.81B",
      "2.91B",
      "50",
      "32"
    ],
    [
      "JUICE-2B-SigLIP2",
      "2.57 s",
      "2474 ms",
      "224²",
      "0.93B",
      "3.03B",
      "50",
      "32"
    ],
    [
      "Janus-Pro-1B",
      "7.54 s",
      "312 ms",
      "384²",
      "0.44B",
      "2.09B",
      "576†",
      "AR†"
    ],
    [
      "MF-1",
      "13.49 s",
      "1446 ms",
      "224²",
      "0.91B",
      "2.55B",
      "128",
      "32"
    ]
  ],
  [
    "Editing",
    "",
    [
      "Model",
      "BG PSNR ↑",
      "BG LPIPS ↓",
      "BG SSIM ↑",
      "Outside LPIPS ↓",
      "Exact ↑"
    ],
    [
      "PITA 2.1B",
      "29.17",
      "0.0394",
      "0.928",
      "0.0000",
      "100%"
    ],
    [
      "JUICE-SigLIP2",
      "21.23",
      "0.0875",
      "0.640",
      "0.0518",
      "0%"
    ],
    [
      "JUICE-DINO",
      "22.05",
      "0.0732",
      "0.683",
      "0.0416",
      "0%"
    ]
  ],
  [
    "Planning",
    "",
    [
      "Model and sampling",
      "JMaze ID",
      "JMaze OOD",
      "VSP 3–6",
      "VSP 7",
      "VSP 8"
    ],
    [
      "PITA · coupled",
      "93.6",
      "95.1",
      "99.8",
      "98.0",
      "97.0"
    ],
    [
      "PITA · independent",
      "45.6",
      "74.6",
      "99.5",
      "94.0",
      "88.0"
    ],
    [
      "PITA · text first",
      "50.6",
      "81.0",
      "99.5",
      "94.0",
      "88.0"
    ],
    [
      "PITA · image first",
      "93.6",
      "95.1",
      "100.0",
      "99.0",
      "97.0"
    ],
    [
      "JUICE-DINO · coupled",
      "81.7",
      "–",
      "–",
      "–",
      "–"
    ],
    [
      "JUICE-SigLIP2 · coupled",
      "93.7",
      "–",
      "99.8",
      "94.0",
      "69.0"
    ]
  ]
];
