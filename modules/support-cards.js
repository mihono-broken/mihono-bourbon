(() => {
  'use strict';

  const SUPPORT_CARDS = [
    {
      id: 'support-30277',
      code: 'CARD-30277 // MLB 50',
      title: '[Inorganic Fighting Spirit]',
      jpTitle: '[無機の闘志] ミホノブルボン',
      rarity: 'SSR',
      rarityClass: 'ssr',
      type: 'SSR POWER',
      typeClass: 'power',
      image: 'assets/gallery/support-30277.webp',
      metaRole: 'Power & Opening-Gate Anchor',
      summary:
        'High-output Front Runner Power SSR with 100 Specialty Priority, +15% Training Effectiveness, and a unique Skill Pt +2 bonus at 80+ Bond. Delivers Taking the Lead and Standout (傑出) for Front Runner and Runaway builds.',
      statBonuses: [
        { label: 'Skill Pt (Unique)', value: '+2 (Bond 80+)' },
        { label: 'Stamina Bonus', value: '+1' },
        { label: 'Init Power', value: '+25' },
        { label: 'Init Bond', value: '+35' }
      ],
      meters: [
        { label: 'Specialty Priority', value: '100', pct: 100, tone: 'gold' },
        { label: 'Friendship Bonus', value: '40%', pct: 90, tone: 'violet' },
        { label: 'Training Effectiveness', value: '15%', pct: 84, tone: 'default' },
        { label: 'Hint Lv / Frequency', value: 'Lv.3 / +80%', pct: 94, tone: 'gold' }
      ],
      goldSkills: [
        {
          name: 'Taking the Lead',
          jp: '先手必勝',
          desc: 'Core opening-leg acceleration right out of the starting gate; essential for claiming Position 1 before the first bend.'
        },
        {
          name: 'Standout',
          jp: '傑出',
          desc: 'High-value Front Runner contest skill awarded alongside Taking the Lead upon completing the third chain event.'
        }
      ],
      hints: [
        { name: 'Early Lead', core: true },
        { name: 'Front Runner Straightaways ○', core: true },
        { name: 'Front Runner Corners ○', core: true },
        { name: 'Position Pilfer', core: false },
        { name: 'Fast-Paced', core: false },
        { name: 'Standard Distance ○', core: false }
      ],
      events: [
        {
          id: 'ev-30277-1',
          type: 'CHAIN 1',
          name: 'Spark: Quietly Smoldering',
          jp: '火種：静かにくすぶる',
          context:
            'Automatic opening chapter of the chain event — Bourbon channels quiet intensity into her hill workouts.',
          options: [
            {
              slot: 'AUTO EVENT (NO CHOICE)',
              label: 'Observe Bourbon’s focused conditioning',
              recommended: true,
              preview: [
                { text: 'Energy +10', tone: 'pos' },
                { text: 'Power +10', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' },
                { text: 'Chain Continues', tone: 'gold' }
              ],
              outcomes: [
                { key: 'Energy / Power', val: '+10 / +10' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Choice Required', val: 'None (Auto-advance)' },
                { key: 'Chain Status', val: 'Advances to Chain 2' }
              ],
              verdict:
                'Free Energy, Power, and Bond with no downside—smoothly sets up Chain 2 and the double-gold Chain 3 payoff.',
              tradeoffTag: 'AUTO CHAIN // FREE ENERGY + POWER'
            }
          ]
        },
        {
          id: 'ev-30277-2',
          type: 'CHAIN 2',
          name: 'Ignition: Gathering Heat',
          jp: '発火：熱を帯びて',
          context:
            'Bourbon pushes her interval output to overdrive. Decide whether to admire her fierce drive or check on her stamina load.',
          options: [
            {
              slot: 'OPTION 1 (TOP)',
              label: '“(What incredible intensity again...!)”',
              recommended: true,
              preview: [
                { text: 'Energy +10', tone: 'pos' },
                { text: 'Power +5', tone: 'pos' },
                { text: 'Position Pilfer Lv+1', tone: 'gold' }
              ],
              outcomes: [
                { key: 'Energy / Power', val: '+10 / +5' },
                { key: 'Skill Hint', val: 'Position Pilfer (Lv.1)' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Chain Status', val: 'Advances to Chain 3 (火炎：夢焦がれ)' }
              ],
              verdict:
                'Recommended default. Saves Energy during heavy training blocks while providing a useful Front Runner positioning hint.',
              tradeoffTag: 'TEMPO LINE // +10 ENERGY + HINT'
            },
            {
              slot: 'OPTION 2 (BOTTOM)',
              label: '“(She’s pushing hard... will she be okay?)”',
              recommended: false,
              preview: [
                { text: 'Power +30', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Power', val: '+30' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Chain Status', val: 'Advances to Chain 3 (火炎：夢焦がれ)' }
              ],
              verdict:
                'Strong pick if your Energy bar is already full and you want a massive +30 raw Power spike without breaking the chain.',
              tradeoffTag: 'RAW STAT BURST // +30 POWER'
            }
          ]
        },
        {
          id: 'ev-30277-3',
          type: 'RANDOM',
          name: 'Orders Must Be Followed',
          jp: '命令は守らなければならない',
          context:
            'Shared Mihono Bourbon support event: Bourbon insists on securing limited cafeteria bread for her Trainer’s order.',
          options: [
            {
              slot: 'OPTION 1 (TOP)',
              label: 'Wait right in front before opening time',
              recommended: true,
              preview: [
                { text: 'Focus Lv+1', tone: 'gold' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Skill Hint', val: 'Focus (Lv.1)' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Use Case', val: 'Groundwork trigger / Late-Start guard' }
              ],
              verdict:
                'Pick Top if you still need Focus (集中力) as a cheap Groundwork activator or discount toward Concentration.',
              tradeoffTag: 'GROUNDWORK FUEL // FOCUS HINT'
            },
            {
              slot: 'OPTION 2 (BOTTOM)',
              label: 'Dash over as soon as lunch break starts!',
              recommended: false,
              preview: [
                { text: 'Speed +10', tone: 'pos' },
                { text: 'Skill Pt +15', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Speed / Skill Pt', val: '+10 / +15' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Use Case', val: 'Raw Speed & Skill Pt efficiency' }
              ],
              verdict:
                'Take Bottom whenever you already own Focus/Concentration or want pure Speed and Skill Points.',
              tradeoffTag: 'STAT VALUE // +10 SPEED & +15 SKILL PT'
            }
          ]
        }
      ]
    },
    {
      id: 'support-30141',
      code: 'CARD-30141 // MLB 50',
      title: '[Mission: Nourishing the Soul]',
      jpTitle: '[ミッション『心の栄養補給』] ミホノブルボン',
      rarity: 'SSR',
      rarityClass: 'ssr',
      type: 'SSR WIT',
      typeClass: 'wit',
      image: 'assets/gallery/support-30141.webp',
      metaRole: 'Front Runner Wit Staple',
      summary:
        'Premier Front Runner Wit engine. Combines 65 Specialty Priority, +15% Training Effectiveness, Wit +2 / Speed +1 bonuses, and guaranteed Solid Preparation (盤石の構え — gold Groundwork) at the end of its chain.',
      statBonuses: [
        { label: 'Wit Bonus', value: '+2' },
        { label: 'Speed Bonus', value: '+1' },
        { label: 'Wit Recovery', value: '+5' },
        { label: 'Init Bond', value: '+30' }
      ],
      meters: [
        { label: 'Specialty Priority', value: '65', pct: 86, tone: 'default' },
        { label: 'Friendship Bonus', value: '30%', pct: 76, tone: 'violet' },
        { label: 'Training Effectiveness', value: '15%', pct: 84, tone: 'default' },
        { label: 'Hint Lv / Frequency', value: 'Lv.2 / +40%', pct: 76, tone: 'gold' }
      ],
      goldSkills: [
        {
          name: 'Solid Preparation',
          jp: '盤石の構え',
          desc: 'Gold upgrade of Groundwork: triggers strong opening acceleration when 3 skills activate early-race, anchoring every competitive Front Runner ace.'
        }
      ],
      hints: [
        { name: 'Groundwork', core: true },
        { name: 'Early Lead', core: true },
        { name: 'Fast-Paced', core: true },
        { name: 'Final Push', core: false },
        { name: 'Left-Handed ○', core: false },
        { name: 'Firm Conditions ○', core: false },
        { name: 'Highlander', core: false }
      ],
      events: [
        {
          id: 'ev-30141-1',
          type: 'CHAIN 1',
          name: 'Mission: Thunder Drill',
          jp: 'ミッション『雷特訓』',
          context:
            'Bourbon trains to overcome sudden startle reflexes during lightning drills and asks how to proceed.',
          options: [
            {
              slot: 'OPTION 1 (TOP)',
              label: 'Just have to get used to it step by step...',
              recommended: true,
              preview: [
                { text: 'Wit +5~10', tone: 'pos' },
                { text: 'Front Runner Savvy ○ Lv+1~3', tone: 'gold' },
                { text: 'Bond +5~10', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Wit', val: '+5 (Great Success: +10)' },
                { key: 'Skill Hint', val: 'Front Runner Savvy ○ (Lv.1 / Lv.3)' },
                { key: 'Support Bond', val: '+5 (Great Success: +10)' },
                { key: 'Chain Status', val: 'Advances toward Solid Preparation' }
              ],
              verdict:
                'Best pick for Front Runner aces. Front Runner Savvy ○ (逃げのコツ○) doubles as a green skill activator for Solid Preparation / Groundwork.',
              tradeoffTag: 'GREEN TRIGGER // FEEDS SOLID PREPARATION'
            },
            {
              slot: 'OPTION 2 (BOTTOM)',
              label: 'Let’s train your tail!',
              recommended: false,
              preview: [
                { text: 'Energy +10', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Energy', val: '+10' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Skill Hint', val: 'None' },
                { key: 'Chain Status', val: 'Advances toward Solid Preparation' }
              ],
              verdict:
                'Safe alternative if you already have 3+ green skills locked in and strictly want Energy recovery.',
              tradeoffTag: 'ENERGY RECOVERY // +10 ENERGY'
            }
          ]
        },
        {
          id: 'ev-30141-2',
          type: 'CHAIN 2',
          name: 'Mission: Cheering a Friend',
          jp: 'ミッション『友を応援』',
          context:
            'Bourbon prepares to cheer on a comrade from the stands and asks for guidance before the final chain step.',
          options: [
            {
              slot: 'OPTION 1 (TOP)',
              label: 'Remember the Thunder Drill',
              recommended: false,
              preview: [
                { text: 'Speed +10', tone: 'pos' },
                { text: 'Power +10', tone: 'pos' },
                { text: 'Wit +10', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Speed / Power / Wit', val: '+10 / +10 / +10' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Chain Status', val: 'Advances to Chain 3 (Solid Preparation)' }
              ],
              verdict:
                'Outstanding +30 total stats at zero energy cost when your Energy bar is already comfortable.',
              tradeoffTag: 'STAT GAIN // +30 TOTAL STATS'
            },
            {
              slot: 'OPTION 2 (BOTTOM)',
              label: 'You know how reassuring cheers are, right?',
              recommended: true,
              preview: [
                { text: 'Energy +20', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Energy', val: '+20' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Chain Status', val: 'Advances to Chain 3 (Solid Preparation)' },
                { key: 'Chain 3 Payoff', val: 'Solid Preparation Lv+1 + Energy +10 + Wit +10' }
              ],
              verdict:
                'Frequently preferred to save a Rest turn mid-career—especially before Summer Camp—while keeping Chain 3 intact.',
              tradeoffTag: 'TEMPO SAVE // +20 ENERGY'
            }
          ]
        },
        {
          id: 'ev-30141-3',
          type: 'RANDOM',
          name: 'Must Not Harm Others',
          jp: '他人に危害を及ぼしてはならない',
          context:
            'Bourbon drills with heavy weighted gear late at night and asks for your assessment.',
          options: [
            {
              slot: 'OPTION 1 (TOP)',
              label: 'That looks super heavy...',
              recommended: false,
              preview: [
                { text: 'Power +15', tone: 'pos' },
                { text: 'Stamina +5', tone: 'pos' },
                { text: 'Energy -10', tone: 'neg' }
              ],
              outcomes: [
                { key: 'Power / Stamina', val: '+15 / +5' },
                { key: 'Energy', val: '-10' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Risk', val: 'Drains 10 Energy' }
              ],
              verdict:
                'Pick Top only when Energy is capped and you need extra Power/Stamina padding.',
              tradeoffTag: 'STAT PUSH // -10 ENERGY FOR +20 STATS'
            },
            {
              slot: 'OPTION 2 (BOTTOM)',
              label: 'At night, the sound might carry a bit',
              recommended: true,
              preview: [
                { text: 'Energy +10', tone: 'pos' },
                { text: 'Wit +5', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Energy / Wit', val: '+10 / +5' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Risk', val: 'Zero downside' },
                { key: 'Tempo Value', val: 'Extends training chains' }
              ],
              verdict:
                'Recommended default. Free +10 Energy and +5 Wit helps keep rainbow training momentum alive.',
              tradeoffTag: 'SAFE TEMPO // +10 ENERGY & +5 WIT'
            }
          ]
        }
      ]
    },
    {
      id: 'support-30066',
      code: 'CARD-30066 // MLB 50',
      title: '[The Ghost Finds Halloween Magic]',
      jpTitle: '[幽霊さんとハロウィンの魔法] ミホノブルボン',
      rarity: 'SSR',
      rarityClass: 'ssr',
      type: 'SSR WIT',
      typeClass: 'wit',
      image: 'assets/gallery/support-30066.webp',
      metaRole: 'Event Welfare Taking the Lead Wit',
      summary:
        'Story-event reward SSR Wit card from "Make up in Halloween." Easy to Max Limit Break, packing Speed Bonus +1, Wit Friendship Recovery +5, and reliable access to Taking the Lead (先手必勝) for budget Front Runner decks.',
      statBonuses: [
        { label: 'Speed Bonus', value: '+1' },
        { label: 'Wit Recovery', value: '+5' },
        { label: 'Init Wit', value: '+30' },
        { label: 'Init Bond', value: '+20' }
      ],
      meters: [
        { label: 'Specialty Priority', value: '20', pct: 46, tone: 'default' },
        { label: 'Friendship Bonus', value: '20%', pct: 58, tone: 'violet' },
        { label: 'Mood Effect', value: '40%', pct: 76, tone: 'gold' },
        { label: 'Race / Fan Bonus', value: '5% / 10%', pct: 54, tone: 'default' }
      ],
      goldSkills: [
        {
          name: 'Taking the Lead',
          jp: '先手必勝',
          desc: 'Signature Front Runner opening-gate acceleration awarded upon completing the 3-part Halloween event chain—huge value on a free MLB SSR.'
        }
      ],
      hints: [
        { name: 'Early Lead', core: true },
        { name: 'Front Runner Straightaways ○', core: true },
        { name: 'Front Runner Corners ○', core: true },
        { name: 'Focus', core: false },
        { name: 'Momentum (勢い任せ)', core: false }
      ],
      events: [
        {
          id: 'ev-30066-1',
          type: 'CHAIN 1',
          name: 'Halloween Ghost Protocol — Part 1',
          jp: '連続イベント1：仮装の最適化',
          context:
            'Bourbon earnestly evaluates how to execute a spooky Halloween ghost disguise and asks for your feedback.',
          options: [
            {
              slot: 'OPTION 1 (TOP)',
              label: 'I think you’re great just as you are!',
              recommended: true,
              preview: [
                { text: 'Speed +10', tone: 'pos' },
                { text: 'Momentum Lv+1', tone: 'gold' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Speed', val: '+10' },
                { key: 'Skill Hint', val: 'Momentum / 勢い任せ (Lv.1)' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Chain Status', val: 'Advances toward Taking the Lead' }
              ],
              verdict:
                'Recommended default. Adds Speed plus an uphill Front Runner stamina recovery hint while advancing the chain.',
              tradeoffTag: 'BALANCED LINE // +10 SPEED + RECOVERY HINT'
            },
            {
              slot: 'OPTION 2 (BOTTOM)',
              label: 'What about a costume that fits your deadpan face?',
              recommended: false,
              preview: [
                { text: 'Wit +15', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Wit', val: '+15' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Skill Hint', val: 'None' },
                { key: 'Chain Status', val: 'Advances toward Taking the Lead' }
              ],
              verdict:
                'Good alternative if you do not need uphill recovery and want a clean +15 Wit boost.',
              tradeoffTag: 'WIT PUSH // +15 WIT'
            }
          ]
        },
        {
          id: 'ev-30066-2',
          type: 'CHAIN 3',
          name: 'Halloween Magic — Finale',
          jp: '連続イベント3：ハロウィンの魔法',
          context:
            'Completing the 3-step Halloween chain unlocks Bourbon’s signature Front Runner gold acceleration skill.',
          options: [
            {
              slot: 'CHAIN PAYOFF',
              label: 'Complete Halloween Mission',
              recommended: true,
              preview: [
                { text: 'Taking the Lead Lv+1', tone: 'gold' },
                { text: 'Stamina +5', tone: 'pos' },
                { text: 'Wit +10', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Gold Skill Hint', val: 'Taking the Lead (Lv.1)' },
                { key: 'Stamina / Wit', val: '+5 / +10' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Build Role', val: 'Free MLB Taking the Lead source' }
              ],
              verdict:
                'The main reason to run Card #30066 in early or F2P Front Runner decks—pairs cleanly with Groundwork for opening-gate dominance.',
              tradeoffTag: 'CHAIN REWARD // TAKING THE LEAD'
            }
          ]
        },
        {
          id: 'ev-30066-3',
          type: 'RANDOM',
          name: 'Orders Must Be Followed',
          jp: '命令は守らなければならない',
          context:
            'Bourbon prepares to execute a lunchtime cafeteria mission for her Trainer.',
          options: [
            {
              slot: 'OPTION 1 (TOP)',
              label: 'Wait right in front before opening time',
              recommended: true,
              preview: [
                { text: 'Focus Lv+1', tone: 'gold' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Skill Hint', val: 'Focus (Lv.1)' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Synergy', val: 'Cheap early-race Groundwork trigger' }
              ],
              verdict:
                'Best pick for Front Runner aces looking for Focus to guard against Late Starts and activate Groundwork.',
              tradeoffTag: 'GATE GUARD // FOCUS HINT'
            },
            {
              slot: 'OPTION 2 (BOTTOM)',
              label: 'Dash over as soon as lunch break starts!',
              recommended: false,
              preview: [
                { text: 'Speed +10', tone: 'pos' },
                { text: 'Skill Pt +15', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Speed / Skill Pt', val: '+10 / +15' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Synergy', val: 'Pure stat & Skill Pt value' }
              ],
              verdict:
                'Take Bottom if you already have Concentration/Focus from another source.',
              tradeoffTag: 'STAT GAIN // +10 SPEED & +15 SKILL PT'
            }
          ]
        }
      ]
    },
    {
      id: 'support-30059',
      code: 'CARD-30059 // MLB 50',
      title: '[Fugue of Fortune]',
      jpTitle: '[祝福はフーガ] ミホノブルボン',
      rarity: 'SSR',
      rarityClass: 'ssr',
      type: 'SSR STAMINA',
      typeClass: 'stamina',
      image: 'assets/gallery/support-30059.webp',
      metaRole: 'UmaBako 2 Bonus Stamina SSR',
      summary:
        'Blu-ray bonus SSR Stamina card ("UmaBako 2" Vol. 2) featuring Mihono Bourbon beside Rice Shower. Supplies 40% Friendship Bonus, 40% Mood Effect, a Stamina Bonus unique, and Unrestrained (逃亡者) for Front Runner builds.',
      statBonuses: [
        { label: 'Stamina Bonus', value: 'Unique' },
        { label: 'Init Stamina', value: '+30' },
        { label: 'Init Bond', value: '+20' },
        { label: 'Fan Bonus', value: '+15%' }
      ],
      meters: [
        { label: 'Friendship Bonus', value: '40%', pct: 88, tone: 'violet' },
        { label: 'Mood Effect', value: '40%', pct: 76, tone: 'default' },
        { label: 'Hint Lv / Frequency', value: 'Lv.1 / +40%', pct: 68, tone: 'gold' },
        { label: 'Race / Fan Bonus', value: '5% / 15%', pct: 62, tone: 'default' }
      ],
      goldSkills: [
        {
          name: 'Unrestrained',
          jp: '逃亡者',
          desc: 'Final-corner acceleration burst while holding 1st place (gold upgrade of Final Push / 押し切り準備)—deadly on Mile and Medium courses.'
        }
      ],
      hints: [
        { name: 'Early Lead', core: true },
        { name: 'Front Runner Straightaways ○', core: true },
        { name: 'Front Runner Corners ○', core: true },
        { name: 'Snowy Days ○', core: false },
        { name: 'Focus (Event)', core: false }
      ],
      events: [
        {
          id: 'ev-30059-1',
          type: 'CHAIN 1',
          name: 'Bestie☆Koyoshi-chan — Inquiry',
          jp: 'なかよし☆こよしちゃん ～探求編～',
          context:
            'Bourbon researches the mechanics of friendship with characteristic seriousness and awaits your directive.',
          options: [
            {
              slot: 'OPTION 1 (TOP)',
              label: 'Encourage Bourbon’s earnest research',
              recommended: true,
              preview: [
                { text: 'Skill Pt +10', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' },
                { text: 'Chain Continues', tone: 'gold' }
              ],
              outcomes: [
                { key: 'Skill Pt', val: '+10' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Chain Status', val: 'Advances cleanly to Investigation' }
              ],
              verdict:
                'Recommended default. Builds Support Bond without penalty and keeps the Unrestrained chain moving smoothly.',
              tradeoffTag: 'OPTIMAL LINE // +5 BOND & +10 SKILL PT'
            },
            {
              slot: 'OPTION 2 (BOTTOM)',
              label: 'Prioritize raising Mood immediately',
              recommended: false,
              preview: [
                { text: 'Mood +2', tone: 'pos' },
                { text: 'Bond -5', tone: 'neg' }
              ],
              outcomes: [
                { key: 'Mood', val: '+2 Stages' },
                { key: 'Support Bond', val: '-5' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Use Case', val: 'Emergency Mood rescue' }
              ],
              verdict:
                'Emergency recovery choice if your trainee’s Mood just tanked to Bad/Awful and you need +2 Mood without spending a Recreation turn.',
              tradeoffTag: 'MOOD RESCUE // +2 MOOD AT -5 BOND'
            }
          ]
        },
        {
          id: 'ev-30059-2',
          type: 'CHAIN 2',
          name: 'Bestie☆Koyoshi-chan — Investigation',
          jp: 'なかよし☆こよしちゃん ～調査編～',
          context:
            'Automatic mid-chain chapter as Bourbon puts her friendship hypothesis into field observation.',
          options: [
            {
              slot: 'AUTO EVENT (NO CHOICE)',
              label: 'Continue field observation',
              recommended: true,
              preview: [
                { text: 'Speed +5', tone: 'pos' },
                { text: 'Stamina +5', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Speed / Stamina', val: '+5 / +5' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Energy', val: '0 (Neutral)' },
                { key: 'Chain Status', val: 'Advances to Chain 3 (Unrestrained)' }
              ],
              verdict:
                'Automatic transition step that adds balanced Speed/Stamina and Bond before the final Unrestrained roll.',
              tradeoffTag: 'AUTO CHAIN // +5 SPD / +5 STA / +5 BOND'
            }
          ]
        },
        {
          id: 'ev-30059-3',
          type: 'CHAIN 3',
          name: 'Bestie☆Koyoshi-chan — Practice',
          jp: 'なかよし☆こよしちゃん ～実践編～',
          context:
            'Final step of the UmaBako 2 chain: rolls between gold Unrestrained (逃亡者) and white Final Push (押し切り準備).',
          options: [
            {
              slot: 'OUTCOME A (SUCCESS)',
              label: 'Gold Skill Roll — Unrestrained',
              recommended: true,
              preview: [
                { text: 'Unrestrained Lv+3', tone: 'gold' },
                { text: 'Stamina +10', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Gold Skill Hint', val: 'Unrestrained / 逃亡者 (Lv.3)' },
                { key: 'Stamina', val: '+10' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Track Fit', val: 'Best on Mile & short Medium tracks' }
              ],
              verdict:
                'Jackpot result: Lv.3 discount on Unrestrained saves huge Skill Points for Front Runner aces.',
              tradeoffTag: 'GOLD ROLL // UNRESTRAINED LV+3'
            },
            {
              slot: 'OUTCOME B (FALLBACK)',
              label: 'White Skill Roll — Final Push',
              recommended: false,
              preview: [
                { text: 'Final Push Lv+3', tone: 'gold' },
                { text: 'Stamina +5', tone: 'pos' },
                { text: 'Bond +5', tone: 'pos' }
              ],
              outcomes: [
                { key: 'Skill Hint', val: 'Final Push / 押し切り準備 (Lv.3)' },
                { key: 'Stamina', val: '+5' },
                { key: 'Support Bond', val: '+5' },
                { key: 'Use Case', val: 'Cheap final-corner acceleration discount' }
              ],
              verdict:
                'Even on the fallback roll, Lv.3 Final Push is inexpensive and useful for parent farming.',
              tradeoffTag: 'FALLBACK ROLL // FINAL PUSH LV+3'
            }
          ]
        }
      ]
    }
  ];

  function playClickSfx() {
    try {
      window.MB?.playSfx?.('click');
    } catch (_) {
      // Optional audio hook; ignore if unavailable
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getDefaultOptionIndex(eventItem) {
    const recIdx = eventItem.options.findIndex((opt) => opt.recommended);
    return recIdx >= 0 ? recIdx : 0;
  }

  function initSupportCardsInspector() {
    const root = document.getElementById('support-cards-root');
    if (!root || root.dataset.scardInitialized === 'true') return;
    root.dataset.scardInitialized = 'true';

    const state = {
      cardIndex: 0,
      eventIndex: 0,
      optionIndex: getDefaultOptionIndex(SUPPORT_CARDS[0].events[0])
    };

    function render() {
      const card = SUPPORT_CARDS[state.cardIndex];
      const activeEvent = card.events[state.eventIndex] || card.events[0];
      const activeOption = activeEvent.options[state.optionIndex] || activeEvent.options[0];

      const tabsHtml = SUPPORT_CARDS.map((item, idx) => {
        const isSelected = idx === state.cardIndex;
        return `
          <button
            type="button"
            class="scard-tab"
            role="tab"
            id="scard-tab-${item.id}"
            aria-selected="${isSelected ? 'true' : 'false'}"
            aria-controls="scard-stage-panel"
            tabindex="${isSelected ? '0' : '-1'}"
            data-scard-select="${idx}"
          >
            <span class="scard-tab-thumb">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)} support card artwork" loading="lazy" />
            </span>
            <span class="scard-tab-info">
              <span class="scard-tab-badges">
                <span class="scard-badge scard-badge--${item.rarityClass}">${escapeHtml(item.rarity)}</span>
                <span class="scard-badge scard-badge--${item.typeClass}">${escapeHtml(item.type)}</span>
              </span>
              <span class="scard-tab-title">${escapeHtml(item.title)}</span>
              <span class="scard-tab-sub">${escapeHtml(item.metaRole)}</span>
            </span>
          </button>
        `;
      }).join('');

      const statPillsHtml = card.statBonuses
        .map(
          (bonus) => `
            <span class="scard-stat-pill">
              <span>${escapeHtml(bonus.label)}</span>
              <strong>${escapeHtml(bonus.value)}</strong>
            </span>
          `
        )
        .join('');

      const metersHtml = card.meters
        .map((meter) => {
          const fillClass =
            meter.tone === 'gold'
              ? ' scard-meter-fill--gold'
              : meter.tone === 'violet'
                ? ' scard-meter-fill--violet'
                : '';
          return `
            <div class="scard-meter-row">
              <div class="scard-meter-label">
                <span>${escapeHtml(meter.label)}</span>
                <span class="scard-meter-val">${escapeHtml(meter.value)}</span>
              </div>
              <div class="scard-meter-track" role="progressbar" aria-label="${escapeHtml(meter.label)}" aria-valuenow="${meter.pct}" aria-valuemin="0" aria-valuemax="100">
                <div class="scard-meter-fill${fillClass}" style="width: ${meter.pct}%"></div>
              </div>
            </div>
          `;
        })
        .join('');

      const goldSkillsHtml = card.goldSkills
        .map(
          (skill) => `
            <div class="scard-gold-card">
              <div class="scard-gold-head">
                <span class="scard-gold-name">★ ${escapeHtml(skill.name)}</span>
                <span class="scard-gold-jp">${escapeHtml(skill.jp)}</span>
              </div>
              <p class="scard-gold-desc">${escapeHtml(skill.desc)}</p>
            </div>
          `
        )
        .join('');

      const hintsHtml = card.hints
        .map(
          (hint) => `
            <span class="scard-hint-tag${hint.core ? ' scard-hint-tag--core' : ''}">
              ${escapeHtml(hint.name)}
            </span>
          `
        )
        .join('');

      const eventTabsHtml = card.events
        .map((ev, idx) => {
          const isSelected = idx === state.eventIndex;
          return `
            <button
              type="button"
              class="scard-event-tab"
              role="tab"
              aria-selected="${isSelected ? 'true' : 'false'}"
              tabindex="${isSelected ? '0' : '-1'}"
              data-scard-event="${idx}"
            >
              <span class="scard-event-type">${escapeHtml(ev.type)}</span>
              <span>${escapeHtml(ev.name)}</span>
            </button>
          `;
        })
        .join('');

      const optionsHtml = activeEvent.options
        .map((opt, idx) => {
          const isPressed = idx === state.optionIndex;
          const previewHtml = opt.preview
            .map(
              (delta) =>
                `<span class="scard-delta scard-delta--${escapeHtml(delta.tone)}">${escapeHtml(delta.text)}</span>`
            )
            .join('');
          return `
            <button
              type="button"
              class="scard-option-btn"
              aria-pressed="${isPressed ? 'true' : 'false'}"
              data-scard-option="${idx}"
            >
              <span class="scard-option-top">
                <span class="scard-option-slot">${escapeHtml(opt.slot)}</span>
                ${opt.recommended ? '<span class="scard-rec-badge">RECOMMENDED</span>' : ''}
              </span>
              <span class="scard-option-label">${escapeHtml(opt.label)}</span>
              <span class="scard-option-preview">${previewHtml}</span>
            </button>
          `;
        })
        .join('');

      const outcomesHtml = activeOption.outcomes
        .map(
          (row) => `
            <li>
              <span>${escapeHtml(row.key)}</span>
              <strong>${escapeHtml(row.val)}</strong>
            </li>
          `
        )
        .join('');

      root.innerHTML = `
        <div class="scard-shell">
          <div class="scard-topbar">
            <div class="scard-topbar-left">
              <span class="scard-pulse-dot" aria-hidden="true"></span>
              <div>
                <p class="scard-kicker">TRACEN DECK INTEL // SUPPORT CARD INSPECTOR</p>
                <h3 class="scard-heading">Mihono Bourbon Support Telemetry</h3>
              </div>
            </div>
            <div class="scard-topbar-meta">
              <span class="scard-chip">4 CARDS INDEXED</span>
              <span class="scard-chip scard-chip--accent">FRONT RUNNER BUILD GUIDE</span>
            </div>
          </div>

          <div class="scard-layout">
            <aside class="scard-rail" aria-label="Support card selector">
              <div class="scard-rail-label">
                <span>SELECT CARD</span>
                <span>0${state.cardIndex + 1} / 0${SUPPORT_CARDS.length}</span>
              </div>
              <div class="scard-tablist" role="tablist" aria-label="Mihono Bourbon Support Cards">
                ${tabsHtml}
              </div>
              <div class="scard-rail-foot">
                <strong>TIP:</strong> Use Arrow keys to cycle cards, then click <strong>Option 1 (Top)</strong> vs <strong>Option 2 (Bottom)</strong> to compare training event trade-offs.
              </div>
            </aside>

            <section
              class="scard-stage"
              id="scard-stage-panel"
              role="tabpanel"
              aria-labelledby="scard-tab-${card.id}"
            >
              <div class="scard-hero">
                <div class="scard-art-frame">
                  <img
                    class="scard-art-img"
                    src="${escapeHtml(card.image)}"
                    alt="${escapeHtml(card.title)} full card art"
                  />
                  <div class="scard-art-tag">
                    <span class="scard-badge scard-badge--${card.rarityClass}">${escapeHtml(card.rarity)}</span>
                    <span class="scard-badge scard-badge--${card.typeClass}">${escapeHtml(card.type)}</span>
                  </div>
                </div>

                <div class="scard-hero-meta">
                  <div class="scard-hero-top">
                    <span class="scard-badge scard-badge--${card.typeClass}">${escapeHtml(card.metaRole)}</span>
                    <span class="scard-card-id">${escapeHtml(card.code)}</span>
                  </div>
                  <h4 class="scard-card-title">${escapeHtml(card.title)}</h4>
                  <p class="scard-card-jp">${escapeHtml(card.jpTitle)}</p>
                  <p class="scard-card-summary">${escapeHtml(card.summary)}</p>
                  <div class="scard-stat-pills" aria-label="Key stat bonuses">
                    ${statPillsHtml}
                  </div>
                </div>
              </div>

              <div class="scard-grid-2">
                <div class="scard-panel">
                  <div class="scard-panel-head">
                    <h5 class="scard-panel-title">STAT BONUSES &amp; SPECIALTY METERS</h5>
                    <span class="scard-panel-sub">MAX LIMIT BREAK</span>
                  </div>
                  <div class="scard-meters">
                    ${metersHtml}
                  </div>
                </div>

                <div class="scard-panel">
                  <div class="scard-panel-head">
                    <h5 class="scard-panel-title">SIGNATURE SKILLS &amp; HINT POOL</h5>
                    <span class="scard-panel-sub">FRONT RUNNER SYNERGY</span>
                  </div>
                  <div class="scard-gold-list">
                    ${goldSkillsHtml}
                  </div>
                  <div class="scard-hint-label">HINT POOL TAGS</div>
                  <div class="scard-hints">
                    ${hintsHtml}
                  </div>
                </div>
              </div>

              <div class="scard-events">
                <div class="scard-events-head">
                  <div>
                    <h5 class="scard-panel-title">TRAINING EVENT CHEAT-SHEET</h5>
                  </div>
                  <div class="scard-event-tabs" role="tablist" aria-label="Training events for ${escapeHtml(card.title)}">
                    ${eventTabsHtml}
                  </div>
                </div>

                <div class="scard-event-banner">
                  <h6 class="scard-event-name">${escapeHtml(activeEvent.name)}</h6>
                  <span class="scard-event-jp">${escapeHtml(activeEvent.jp)}</span>
                  <p class="scard-event-context">${escapeHtml(activeEvent.context)}</p>
                </div>

                <div class="scard-options-grid${activeEvent.options.length === 1 ? ' scard-options-grid--single' : ''}" role="group" aria-label="Event choice comparison">
                  ${optionsHtml}
                </div>

                <div class="scard-outcome" aria-live="polite">
                  <div class="scard-outcome-col">
                    <span class="scard-outcome-kicker">TELEMETRY OUTCOME // ${escapeHtml(activeOption.slot)}</span>
                    <ul class="scard-outcome-list">
                      ${outcomesHtml}
                    </ul>
                  </div>
                  <div class="scard-outcome-col">
                    <span class="scard-outcome-kicker">FRONT RUNNER BUILD VERDICT</span>
                    <p class="scard-verdict-text">${escapeHtml(activeOption.verdict)}</p>
                    <span class="scard-verdict-tag">▸ ${escapeHtml(activeOption.tradeoffTag)}</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      `;
    }

    function selectCard(nextIndex, shouldFocusTab = false) {
      const bounded = (nextIndex + SUPPORT_CARDS.length) % SUPPORT_CARDS.length;
      if (bounded === state.cardIndex && !shouldFocusTab) return;
      state.cardIndex = bounded;
      state.eventIndex = 0;
      state.optionIndex = getDefaultOptionIndex(SUPPORT_CARDS[bounded].events[0]);
      playClickSfx();
      render();
      if (shouldFocusTab) {
        const activeTab = root.querySelector(`[data-scard-select="${bounded}"]`);
        activeTab?.focus();
      }
    }

    function selectEvent(nextEventIndex, shouldFocusTab = false) {
      const events = SUPPORT_CARDS[state.cardIndex].events;
      const bounded = (nextEventIndex + events.length) % events.length;
      if (bounded === state.eventIndex && !shouldFocusTab) return;
      state.eventIndex = bounded;
      state.optionIndex = getDefaultOptionIndex(events[bounded]);
      playClickSfx();
      render();
      if (shouldFocusTab) {
        const activeEvTab = root.querySelector(`[data-scard-event="${bounded}"]`);
        activeEvTab?.focus();
      }
    }

    function selectOption(nextOptionIndex) {
      const options = SUPPORT_CARDS[state.cardIndex].events[state.eventIndex].options;
      if (nextOptionIndex < 0 || nextOptionIndex >= options.length) return;
      if (nextOptionIndex === state.optionIndex) return;
      state.optionIndex = nextOptionIndex;
      playClickSfx();
      render();
    }

    root.addEventListener('click', (event) => {
      const cardBtn = event.target.closest('[data-scard-select]');
      if (cardBtn) {
        selectCard(Number(cardBtn.dataset.scardSelect));
        return;
      }

      const eventBtn = event.target.closest('[data-scard-event]');
      if (eventBtn) {
        selectEvent(Number(eventBtn.dataset.scardEvent));
        return;
      }

      const optionBtn = event.target.closest('[data-scard-option]');
      if (optionBtn) {
        selectOption(Number(optionBtn.dataset.scardOption));
      }
    });

    root.addEventListener('keydown', (event) => {
      const cardBtn = event.target.closest('[data-scard-select]');
      if (cardBtn) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          event.preventDefault();
          selectCard(state.cardIndex + 1, true);
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          event.preventDefault();
          selectCard(state.cardIndex - 1, true);
        } else if (event.key === 'Home') {
          event.preventDefault();
          selectCard(0, true);
        } else if (event.key === 'End') {
          event.preventDefault();
          selectCard(SUPPORT_CARDS.length - 1, true);
        }
        return;
      }

      const eventBtn = event.target.closest('[data-scard-event]');
      if (eventBtn) {
        const total = SUPPORT_CARDS[state.cardIndex].events.length;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          selectEvent(state.eventIndex + 1, true);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          selectEvent(state.eventIndex - 1, true);
        } else if (event.key === 'Home') {
          event.preventDefault();
          selectEvent(0, true);
        } else if (event.key === 'End') {
          event.preventDefault();
          selectEvent(total - 1, true);
        }
      }
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSupportCardsInspector, { once: true });
  } else {
    initSupportCardsInspector();
  }
})();
