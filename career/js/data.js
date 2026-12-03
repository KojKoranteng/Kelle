/* ==========================================================================
   DATA AND QUESTIONS: WHERE TO ADJUST QUESTIONS, LISTS AND LABELS
   --------------------------------------------------------------------------
   Everything the learner picks from or answers lives here, so it can be edited
   without touching the app logic. Activities live in activities.js.
   Nothing in this file is pre-filled learner data.
   Style note: visible copy avoids em dashes and en dashes.
   ========================================================================== */
window.KC = window.KC || {};

KC.APP = { title: 'Career Change Explorer', version: '2.0 prototype' };

/* ---- The journey: eight stops. `color` is a palette key used for that stage. ---- */
KC.STAGES = [
  { id: 'start',     name: 'Starting point',        short: 'Start',     color: 'lime',     icon: 'flag' },
  { id: 'values',    name: 'What matters',          short: 'Values',    color: 'blush',    icon: 'heart' },
  { id: 'direction', name: 'Where you are heading', short: 'Direction', color: 'aqua',     icon: 'arrow' },
  { id: 'strengths', name: 'What you are good at',  short: 'Strengths', color: 'sun',      icon: 'spark' },
  { id: 'needs',     name: 'What you need',         short: 'Needs',     color: 'daydream', icon: 'house' },
  { id: 'style',     name: 'How you work',          short: 'Style',     color: 'mint',     icon: 'wave' },
  { id: 'paths',     name: 'Where it could lead',   short: 'Paths',     color: 'blush',    icon: 'fork' },
  { id: 'summary',   name: 'Your map',              short: 'Map',       color: 'sun',      icon: 'map' }
];

/* ---- Starting point (co-design draft: change freely) ---- */
KC.START = {
  purposes: [
    { id: 'find',    label: 'I am looking for a career',         sub: 'Starting out, or finding my first real direction' },
    { id: 'retrain', label: 'I want to change or retrain',       sub: 'Moving on from what I do now' },
    { id: 'self',    label: 'I am thinking of working for myself', sub: 'Freelance, a small business or a practice of my own' },
    { id: 'unsure',  label: 'I am not sure yet',                 sub: 'I just know something needs to shift' }
  ],
  situations: [
    { id: 'working',  label: 'Working' },
    { id: 'studying', label: 'Studying' },
    { id: 'between',  label: 'Between jobs' },
    { id: 'break',    label: 'On a break' },
    { id: 'selfemp',  label: 'Already self-employed' },
    { id: 'other',    label: 'Something else' }
  ],
  nudges: [
    { id: 'money',     label: 'More money' },
    { id: 'meaning',   label: 'More meaning' },
    { id: 'flex',      label: 'More flexibility' },
    { id: 'stability', label: 'More stability' },
    { id: 'challenge', label: 'A new challenge' },
    { id: 'balance',   label: 'Better balance' },
    { id: 'skills',    label: 'Using my skills better' },
    { id: 'pace',      label: 'A change of pace' },
    { id: 'fresh',     label: 'A fresh start' }
  ],
  horizons: [
    { id: 'asap',    label: 'As soon as I can' },
    { id: 'six',     label: 'Within six months' },
    { id: 'year',    label: 'Within a year or two' },
    { id: 'explore', label: 'Just exploring for now' }
  ],
  clarity: [
    { v: 1, label: 'Not clear yet' }, { v: 2, label: 'A little clear' }, { v: 3, label: 'Fairly clear' },
    { v: 4, label: 'Quite clear' },   { v: 5, label: 'Very clear' }
  ]
};

/* ---- Levels: every level walks the WHOLE journey. Deeper levels ask more questions. ----
   picks     : how many values to choose in each group
   rate      : which groups get "is this being met?"
   text      : which text boxes show per group (why / insight / action)
   acts      : activity cards shown (1 = 12, 2 = 30, 3 = all 70)
   pers      : personality statements per area (1, 2 or 4)
   ctxMax    : contextual requirements to choose
   pathsMax  : roles or courses to compare
   crit      : which items are scored when rating a path                         */
KC.LEVELS = [
  { id: 1, name: 'Quick Scan', time: '10 to 15 minutes', blurb: 'The whole journey, with just a few questions at each stop.',
    picks: { E: 3, I: 3, N: 2, NI: 2, A: 2 }, rate: ['E', 'I'],
    text: { E: ['why'], I: [], N: [], NI: [], A: [] },
    acts: 1, pers: 1, ctxMax: 6, pathsMax: 4,
    crit: { groups: ['E'], ctx: ['E', 'A'], key: 3, cpd: 0, avoid: 0 } },
  { id: 2, name: 'Standard', time: '30 to 45 minutes', blurb: 'The full values matrix, a solid set of strengths cards and a scored shortlist.',
    picks: { E: 5, I: 5, N: 5, NI: 5, A: 5 }, rate: ['E', 'I', 'A'],
    text: { E: ['why', 'insight', 'action'], I: ['why', 'insight'], N: [], NI: [], A: ['why'] },
    acts: 2, pers: 2, ctxMax: 8, pathsMax: 8,
    crit: { groups: ['E', 'I', 'A'], ctx: ['E', 'A'], key: 4, cpd: 2, avoid: 0 } },
  { id: 3, name: 'Deep Dive', time: '60 minutes or more', blurb: 'Every activity, every prompt, an expanded style profile and fuller feedback.',
    picks: { E: 5, I: 5, N: 5, NI: 5, A: 5 }, rate: ['E', 'I', 'N', 'A'],
    text: { E: ['why', 'insight', 'action'], I: ['why', 'insight', 'action'], N: ['why', 'insight'], NI: ['why'], A: ['why', 'insight', 'action'] },
    acts: 3, pers: 4, ctxMax: 12, pathsMax: 20,
    crit: { groups: ['E', 'I', 'N', 'A'], ctx: ['E', 'I', 'N', 'A'], key: 99, cpd: 99, avoid: 99 } }
];

/* ---- Values (the 40 from the "1. Values" matrix, plus Pleasure from the drop-down list) ---- */
KC.VALUES = [
  'Achievement', 'Adventure', 'Affiliation', 'Artistic creativity', 'Authority', 'Autonomy',
  'Belonging', 'Intellectual challenge', 'Physical challenge', 'Community activity',
  'Competition', 'Contentment', 'Control', 'Ethical standards', 'Excitement',
  'Financial security', 'Freedom and independence', 'Friendship', 'Fun', 'Helping others',
  'Impact on society', 'Influence', 'Integrity', 'Learning and growth',
  'Legacy', 'Life balance', 'Location', 'Loyalty', 'Peace', 'Physical health',
  'Pleasure', 'Prosperity', 'Recognition', 'Safety and security', 'Self realisation',
  'Spiritual and emotional health', 'Stability and routine', 'Status', 'Time', 'Travel',
  'Variety and choice'
];
/* Positive screens (Essential, Important, Nice to have, Not important) use KC.VALUES only.
   The "Important to avoid" screen uses KC.VALUES_AVOID (things most people would rather not have)
   plus KC.VALUES_AMBIG (values that some people want and others would rather avoid). */
KC.VALUES_AVOID = [
  'Pressure', 'Unprofessionalism', 'Micromanagement', 'A long commute', 'Office politics', 'Constant change',
  'Isolation', 'Repetitive tasks', 'Unpredictable hours', 'Being on call', 'Low pay', 'Job insecurity',
  'Bullying or a harsh culture', 'Lack of recognition', 'Unclear expectations', 'A heavy workload', 'Dishonesty',
  'Discrimination', 'Boredom', 'Rigid rules', 'Lots of meetings', 'Being stuck at a desk', 'Conflict',
  'Constant targets', 'Lack of progression', 'Noisy or chaotic places', 'Dealing with upset customers', 'Working alone all day'
];
KC.VALUES_AMBIG = ['Authority', 'Competition', 'Control', 'Status', 'Influence', 'Travel', 'Stability and routine', 'Physical challenge'];

/* Importance groups. `weight` is the scoring weight (see scoring.js). */
KC.GROUPS = [
  { id: 'E',  name: 'Essential',          short: 'Essential', color: 'blueprint', pick: 'Pick the values that are essential to you.',                    weight: 4 },
  { id: 'I',  name: 'Important to have',  short: 'Important', color: 'clear',     pick: 'Now pick the ones that are important to have.',                  weight: 3 },
  { id: 'N',  name: 'Nice to have',       short: 'Nice',      color: 'lime',      pick: 'Which would be nice to have, but you could live without?',        weight: 2 },
  { id: 'NI', name: 'Not important',      short: 'Not important', color: 'daydream', pick: 'Which matter least to you?',                                  weight: 0 },
  { id: 'A',  name: 'Important to avoid', short: 'Avoid',     color: 'pulse',     pick: 'Which would you most like to steer clear of in your work? A few tiles above are values that some people want and others do not.',                            weight: -4 }
];

KC.MET = [
  { id: 'Yes', label: 'Yes', score: 1 }, { id: 'Partially', label: 'Partially', score: 0.3 },
  { id: 'Seldom', label: 'Seldom', score: 0.1 }, { id: 'No', label: 'No', score: 0 }
];

KC.IMPORTANCE = [
  { id: 'E', label: 'Essential' }, { id: 'I', label: 'Important' },
  { id: 'N', label: 'Nice to have' }, { id: 'A', label: 'Avoid' }
];

KC.FIT = [
  { id: '',  label: 'None' }, { id: 'W', label: 'Weak' }, { id: 'M', label: 'Medium' }, { id: 'S', label: 'Strong' }
];

/* ---- Transformation prompts (wording from the brief) ---- */
KC.PROMPTS = {
  achievement: 'What does achievement look like for you?',
  transformFrom: 'What do you want to transform, from what...',
  transformTo: '...to what?',
  transformGoal: 'In one sentence: based on my insights, I want to transform...',
  selfReal: 'What does self realisation look like for you?'
};

/* ---- Deep Dive extra prompts (optional, stored in state.extra) ---- */
KC.EXTRA_PROMPTS = {
  values: [
    { id: 'x_v1', text: 'If one of your essential values were fully met, what else might change?' },
    { id: 'x_v2', text: 'Where do you notice your values showing up in a normal week?' }
  ],
  direction: [
    { id: 'x_t1', text: 'What would be different in a typical day once this change has started?' }
  ],
  strengths: [
    { id: 'x_s1', text: 'When did you last lose track of time while working? What were you doing?' },
    { id: 'x_s2', text: 'Which skill would you most like to use more of in a year from now?' }
  ],
  paths: [
    { id: 'x_c1', text: 'What is one small step you could take in the next 30 days to explore your top match?' },
    { id: 'x_c2', text: 'Who could you talk to who already does something you are curious about?' }
  ]
};

/* ==========================================================================
   CONTEXTUAL REQUIREMENTS: starter list to pick from (learners can add their own)
   `only` limits a suggestion to certain starting-point purposes.
   ========================================================================== */
KC.CTX_GROUPS = [
  { id: 'where', name: 'Where I work', items: [
    'Work from home', 'A hybrid mix', 'Based in an office or on site', 'Mostly outdoors', 'Close to where I live',
    'Open to relocating', 'Some travel for work'] },
  { id: 'when', name: 'Hours and rhythm', items: [
    'Flexible hours', 'Part-time or reduced hours', 'Regular, predictable hours', 'No evenings or weekends',
    'Seasonal or project-based'] },
  { id: 'money', name: 'Money and security', items: [
    'An income that meets my target', 'A stable contract', 'Room to earn more over time', 'Good benefits and holiday'] },
  { id: 'people', name: 'People', items: [
    'Mostly team-based', 'Mostly independent', 'Lots of people contact', 'Working directly with clients or customers',
    'Leading or managing others'] },
  { id: 'feel', name: 'Pace and feel', items: [
    'Fast-paced', 'Calm and steady', 'Varied days', 'A clear routine', 'Creative freedom', 'Physically active',
    'Manageable pressure'] },
  { id: 'grow', name: 'Learning and growth', items: [
    'Quick to qualify', 'Training provided', 'Clear progression', 'Mentoring available', 'Study alongside work'] },
  { id: 'purpose', name: 'Purpose', items: [
    'Makes a difference to others', 'An employer whose values fit mine', 'Uses my existing experience'] },
  { id: 'extra-self', name: 'For working for yourself', only: ['self'], items: [
    'Low start-up cost', 'I set my own prices', 'Building something of my own', 'A steady client base soon'] },
  { id: 'extra-retrain', name: 'For changing or retraining', only: ['retrain'], items: [
    'Funded or affordable training', 'Study part-time', 'A short route to a new role', 'Builds on what I already know'] },
  { id: 'extra-find', name: 'For finding a first direction', only: ['find'], items: [
    'Entry level friendly', 'Apprenticeship or on-the-job training', 'Chances to try different things'] }
];

/* ==========================================================================
   STARTER DATABASE OF ROLES, COURSES AND SELF-EMPLOYMENT IDEAS
   This is a general starter list, not labour market data. Review it with your
   own subject experts and add local qualifications, providers and job titles.
   Format: roles are strings; courses are [name, type].
   ========================================================================== */
KC.PATH_FAMILIES = [
  { id: 'biz', name: 'Business and management',
    roles: ['Project manager', 'Programme manager', 'Operations manager', 'Business analyst', 'Product manager', 'Scrum master',
            'Office manager', 'Business development manager', 'Management consultant', 'Procurement officer', 'Customer success manager',
            'Account manager', 'Change manager'],
    courses: [['Project management qualification (for example PRINCE2 or APM)', 'Certification'], ['Agile and Scrum certification', 'Certification'],
              ['Product management short course', 'Short course'], ['Business analysis certificate', 'Certification'],
              ['Management and leadership diploma', 'Diploma'], ['Business or MBA degree', 'Degree'], ['Lean Six Sigma certification', 'Certification']] },
  { id: 'creative', name: 'Marketing, media and creative',
    roles: ['Digital marketing executive', 'Content writer', 'Social media manager', 'Graphic designer', 'Presentation designer', 'Brand strategist',
            'PR officer', 'Video editor', 'Photographer', 'UX designer', 'Illustrator', 'Voice actor', 'Event planner', 'Podcast producer', 'Journalist'],
    courses: [['Digital marketing certificate', 'Certification'], ['Graphic design course', 'Short course'], ['UX design bootcamp', 'Bootcamp'],
              ['Copywriting course', 'Short course'], ['Video editing course', 'Short course'], ['Photography course', 'Short course'],
              ['Public relations qualification', 'Diploma']] },
  { id: 'tech', name: 'Technology and data',
    roles: ['Software developer', 'Web developer', 'Data analyst', 'Cyber security analyst', 'IT support specialist', 'Systems analyst', 'Software tester',
            'Database administrator', 'Cloud engineer', 'Technical writer', 'No-code app builder'],
    courses: [['Python programming course', 'Short course'], ['Web development bootcamp', 'Bootcamp'], ['Data analytics certificate', 'Certification'],
              ['Cloud computing certification', 'Certification'], ['Cyber security certificate', 'Certification'], ['SQL and databases course', 'Short course'],
              ['Computer science degree (part-time)', 'Degree']] },
  { id: 'people', name: 'People, learning and support',
    roles: ['HR officer', 'Learning and development manager', 'Recruitment consultant', 'Training facilitator', 'Teacher', 'Teaching assistant', 'Careers adviser',
            'Youth worker', 'Community development worker', 'Corporate trainer', 'Support worker', 'Education technology specialist', 'Coach or mentor'],
    courses: [['Teaching qualification', 'Diploma'], ['HR qualification (for example CIPD)', 'Diploma'], ['Coaching qualification', 'Certification'],
              ['Training delivery certificate', 'Certification'], ['Careers guidance qualification', 'Diploma'], ['Education support diploma', 'Diploma'],
              ['Counselling skills course', 'Short course']] },
  { id: 'health', name: 'Health and wellbeing',
    roles: ['Healthcare assistant', 'Wellbeing coach', 'Fitness instructor', 'Personal trainer', 'Yoga or Pilates teacher', 'Nutrition adviser', 'Massage therapist',
            'Pharmacy technician', 'Dental nurse', 'Care manager', 'Public health officer'],
    courses: [['Personal training qualification', 'Certification'], ['Yoga teacher training', 'Certification'], ['Nutrition course', 'Short course'],
              ['Sports massage qualification', 'Certification'], ['Healthcare support apprenticeship', 'Apprenticeship'], ['Nursing degree', 'Degree'],
              ['Health coaching certificate', 'Certification']] },
  { id: 'finance', name: 'Finance and law',
    roles: ['Accountant', 'Bookkeeper', 'Financial adviser', 'Credit controller', 'Payroll specialist', 'Compliance officer', 'Paralegal', 'Insurance underwriter',
            'Tax adviser', 'Investment analyst', 'Fundraiser'],
    courses: [['Bookkeeping qualification', 'Certification'], ['Accounting technician qualification', 'Diploma'], ['Financial planning qualification', 'Diploma'],
              ['Paralegal certificate', 'Certification'], ['Compliance certificate', 'Certification'], ['Chartered accountancy route', 'Apprenticeship'],
              ['Payroll qualification', 'Certification']] },
  { id: 'trades', name: 'Trades, making and engineering',
    roles: ['Electrician', 'Plumber', 'Carpenter', 'Mechanical engineer', 'Engineering technician', 'Welder', 'Furniture maker', 'Gardener or landscaper', 'Builder',
            'Vehicle mechanic', 'Solar panel installer', 'Heating engineer'],
    courses: [['Electrical installation qualification', 'Diploma'], ['Plumbing qualification', 'Diploma'], ['Carpentry and joinery course', 'Diploma'],
              ['Engineering apprenticeship', 'Apprenticeship'], ['Welding course', 'Short course'], ['Renewable energy installer training', 'Certification'],
              ['Landscape gardening course', 'Short course']] },
  { id: 'outdoors', name: 'Outdoors, environment and science',
    roles: ['Environmental consultant', 'Ecologist', 'Conservation officer', 'Forest school leader', 'Outdoor activity instructor', 'Farm manager', 'Laboratory technician',
            'Sustainability manager', 'Park ranger', 'Mapping and GIS officer'],
    courses: [['Environmental management qualification', 'Diploma'], ['Outdoor instructor qualification', 'Certification'], ['Sustainability certificate', 'Certification'],
              ['Horticulture diploma', 'Diploma'], ['Forest school leader training', 'Certification'], ['GIS short course', 'Short course']] },
  { id: 'service', name: 'Customer, retail, travel and hospitality',
    roles: ['Customer service adviser', 'Retail manager', 'Travel consultant', 'Hotel manager', 'Chef', 'Events coordinator', 'Cabin crew', 'Tour guide',
            'Guest experience manager', 'Sales executive'],
    courses: [['Customer service qualification', 'Certification'], ['Hospitality management course', 'Diploma'], ['Travel and tourism qualification', 'Diploma'],
              ['Culinary skills course', 'Short course'], ['Sales training certificate', 'Certification'], ['Event management qualification', 'Diploma']] },
  { id: 'public', name: 'Public, charity and community',
    roles: ['Charity fundraiser', 'Community organiser', 'Policy officer', 'Local government officer', 'Volunteer coordinator', 'Housing officer', 'Advice worker',
            'Grants officer', 'Campaigns officer'],
    courses: [['Fundraising certificate', 'Certification'], ['Charity management course', 'Short course'], ['Public policy short course', 'Short course'],
              ['Community development qualification', 'Diploma'], ['Advice and guidance qualification', 'Diploma']] },
  { id: 'self', name: 'Working for yourself',
    roles: ['Freelance consultant', 'Freelance writer or editor', 'Freelance designer', 'Virtual assistant', 'Online course creator', 'Independent coach or mentor',
            'Workshop facilitator', 'Small online shop', 'Craft or product maker', 'Mobile service business (for example cleaning or dog walking)',
            'Cafe or food business', 'Tutoring business', 'Bookkeeping for small businesses', 'Social media for local businesses', 'Retreat or events business',
            'Photographer for hire', 'Home services business'],
    courses: [['Starting a business course', 'Short course'], ['Small business finance basics', 'Short course'], ['Marketing for small businesses', 'Short course'],
              ['Freelancing fundamentals', 'Short course'], ['Pricing and contracts workshop', 'Short course'], ['Sole trader and tax basics', 'Short course']] }
];

/* Flat searchable list built from the families above. kind: role | course */
KC.PATHS = [];
KC.PATH_FAMILIES.forEach(function (f) {
  f.roles.forEach(function (r) { KC.PATHS.push({ id: f.id + ':r:' + r, name: r, kind: 'role', fam: f.id, famName: f.name }); });
  f.courses.forEach(function (c) { KC.PATHS.push({ id: f.id + ':c:' + c[0], name: c[0], kind: 'course', fam: f.id, famName: f.name, type: c[1] }); });
});

/* Which families lead the "ideas" list for each starting purpose */
KC.PURPOSE_ORDER = {
  find: ['biz', 'creative', 'tech', 'people', 'service', 'health', 'public', 'finance', 'trades', 'outdoors', 'self'],
  retrain: ['tech', 'health', 'people', 'finance', 'trades', 'biz', 'creative', 'outdoors', 'public', 'service', 'self'],
  self: ['self', 'creative', 'people', 'biz', 'tech', 'trades', 'health', 'finance', 'service', 'outdoors', 'public'],
  unsure: ['biz', 'creative', 'people', 'tech', 'health', 'outdoors', 'public', 'service', 'finance', 'trades', 'self']
};

/* ==========================================================================
   PERSONALITY STYLE QUESTIONNAIRE: WHERE TO ADJUST QUESTIONS
   5 areas. Each statement is answered on a 5-point scale. `pole` says which end
   the statement points to (+1 = `hi`, -1 = `lo`). `lv` is the first level the
   statement appears at (1 = every level, 2 = Standard and up, 3 = Deep Dive).
   Internal logic only. This describes working preferences, not fixed traits.
   ========================================================================== */
KC.PERS_DIMS = [
  { id: 'energy', name: 'Energy focus', hi: 'Outer-world', lo: 'Inner-world',
    hiText: 'You tend to draw energy from people, activity and talking ideas through.',
    loText: 'You tend to draw energy from reflection, focus and one-to-one depth.',
    midText: 'You move between people energy and quiet focus fairly evenly.' },
  { id: 'decide', name: 'Decision style', hi: 'Logic-led', lo: 'Values-led',
    hiText: 'You tend to start decisions from facts, evidence and consistency.',
    loText: 'You tend to start decisions from what matters to you and to others.',
    midText: 'You weigh facts and values about equally when deciding.' },
  { id: 'struct', name: 'Structure preference', hi: 'Planned', lo: 'Flexible',
    hiText: 'You tend to like clear plans, rhythms and knowing what comes next.',
    loText: 'You tend to like open options and adapting as things unfold.',
    midText: 'You are comfortable with a mix of plan and flexibility.' },
  { id: 'risk', name: 'Risk tolerance', hi: 'Bold', lo: 'Steady',
    hiText: 'You tend to be drawn to new ventures even where outcomes are uncertain.',
    loText: 'You tend to prefer proven paths and predictable outcomes.',
    midText: 'You take measured risks, depending on what is at stake.' },
  { id: 'collab', name: 'Collaboration style', hi: 'Together', lo: 'Independent',
    hiText: 'You tend to do your best work alongside others and share ownership.',
    loText: 'You tend to do your best work with trust and room to own a piece from start to finish.',
    midText: 'You are comfortable both in a team and working on your own.' }
];

KC.PERS_QS = [
  { id: 'e1', dim: 'energy', pole: 1,  lv: 1, text: 'I feel energised after spending time with a group of people.' },
  { id: 'e2', dim: 'energy', pole: -1, lv: 2, text: 'I do my best thinking when I have quiet time on my own.' },
  { id: 'e3', dim: 'energy', pole: 1,  lv: 3, text: 'I like to talk ideas through out loud before I settle on them.' },
  { id: 'e4', dim: 'energy', pole: -1, lv: 3, text: 'I prefer a few deep conversations to lots of brief ones.' },

  { id: 'd1', dim: 'decide', pole: 1,  lv: 1, text: 'When deciding, I look first at the facts and the logic.' },
  { id: 'd2', dim: 'decide', pole: -1, lv: 2, text: 'When deciding, I look first at how it fits what matters to me and to others.' },
  { id: 'd3', dim: 'decide', pole: 1,  lv: 3, text: 'I am comfortable making a call based on data, even if it is unpopular.' },
  { id: 'd4', dim: 'decide', pole: -1, lv: 3, text: 'I trust my sense of what feels right when the facts are inconclusive.' },

  { id: 's1', dim: 'struct', pole: 1,  lv: 1, text: 'I like a clear plan and knowing what happens next.' },
  { id: 's2', dim: 'struct', pole: -1, lv: 2, text: 'I like keeping options open and adapting as I go.' },
  { id: 's3', dim: 'struct', pole: 1,  lv: 3, text: 'I feel most at ease when tasks are finished well before the deadline.' },
  { id: 's4', dim: 'struct', pole: -1, lv: 3, text: 'I often do some of my best work in a final push.' },

  { id: 'r1', dim: 'risk',   pole: 1,  lv: 1, text: 'I am drawn to new ventures even when the outcome is uncertain.' },
  { id: 'r2', dim: 'risk',   pole: -1, lv: 2, text: 'I prefer proven paths with predictable outcomes.' },
  { id: 'r3', dim: 'risk',   pole: 1,  lv: 3, text: 'I would rather try something and adjust than wait for certainty.' },
  { id: 'r4', dim: 'risk',   pole: -1, lv: 3, text: 'Stability in my income and role matters a lot when I choose work.' },

  { id: 'c1', dim: 'collab', pole: 1,  lv: 1, text: 'I do my best work as part of a team.' },
  { id: 'c2', dim: 'collab', pole: -1, lv: 2, text: 'I do my best work when I am trusted to get on independently.' },
  { id: 'c3', dim: 'collab', pole: 1,  lv: 3, text: 'I enjoy sharing credit and building ideas with others.' },
  { id: 'c4', dim: 'collab', pole: -1, lv: 3, text: 'I like to own a piece of work from start to finish.' }
];

KC.SCALE = [
  { v: 1, label: 'Not like me' }, { v: 2, label: 'A little' }, { v: 3, label: 'Sometimes' },
  { v: 4, label: 'Mostly' },      { v: 5, label: 'Very like me' }
];

/* Palette keys used by the app (hex values live in css/styles.css as tokens) */
KC.COLORS = { lime: '#99C14F', glow: '#F9BF4F', pulse: '#E74647', blueprint: '#004D8A', clear: '#03ABB6', midnight: '#1A2943',
              mint: '#BFE0AA', sun: '#FFE5A6', blush: '#FFBAAA', daydream: '#8DBCE0', aqua: '#ACE4E8', canvas: '#FFF8EE' };


/* ==========================================================================
   PRACTICAL LIMITS (stop 5, after the needs). Region neutral on purpose.
   ========================================================================== */
KC.LIMITS = [
  { id: 'time', title: 'How much time could you give to training or building something new?', opts: [
    { id: 'none', label: 'Very little right now', sub: 'Work, caring or life is full' },
    { id: 'some', label: 'A few hours a week', sub: 'Evenings or weekends' },
    { id: 'lots', label: 'Several hours a week', sub: 'A proper routine alongside other things' },
    { id: 'full', label: 'Full-time for a while', sub: 'I can make room' }] },
  { id: 'money', title: 'What could you put towards training or start-up costs?', opts: [
    { id: 'none', label: 'Nothing yet', sub: 'It would need to be free or funded' },
    { id: 'small', label: 'A small amount', sub: 'Short courses and materials' },
    { id: 'medium', label: 'A moderate amount', sub: 'A recognised qualification' },
    { id: 'large', label: 'A larger investment', sub: 'A degree, bootcamp or business set-up' }] },
  { id: 'income', title: 'How much does your income need to continue while you change?', opts: [
    { id: 'keep', label: 'It needs to stay the same', sub: 'I will change alongside my current work' },
    { id: 'dip', label: 'It could dip for a while', sub: 'Within limits I have thought about' },
    { id: 'pause', label: 'I could pause it', sub: 'I have a cushion or support' }] },
  { id: 'place', title: 'How flexible are you about where you work?', opts: [
    { id: 'stay', label: 'I need to stay local', sub: 'Home or family anchor me' },
    { id: 'travel', label: 'I can travel a bit', sub: 'A longer commute or regular trips' },
    { id: 'remote', label: 'Remote suits me best', sub: 'Location should not matter' },
    { id: 'move', label: 'I could relocate', sub: 'For the right opportunity' }] }
];

/* ==========================================================================
   NEXT STEPS: tiles for the 30-day plan, and the reality-check questions
   ========================================================================== */
KC.PLAN_ACTIONS = [
  'Talk to someone who does this work', 'Read three real job descriptions', 'Look at course details and entry requirements',
  'Try a short taster or free lesson', 'Find out what training could be funded', 'Update my CV or profile with what I learned here',
  'Tell one person about my plan', 'Spend a day shadowing or visiting', 'Write down my top three questions', 'Set aside weekly time for this'
];
KC.REALITY_QS = [
  'What does a normal week really look like?',
  'What do you wish you had known before you started?',
  'What would you do differently if you were starting again?',
  'Who else would you suggest I speak to?'
];

/* ==========================================================================
   ACCESSIBILITY STATEMENT (edit before launch; the bracketed items are for your organisation)
   ========================================================================== */
KC.A11Y = [
  { h: 'Our aim', p: 'This activity is designed to meet WCAG 2.2 level AA. It works with a keyboard alone, with screen readers and with browser zoom up to 200 percent.' },
  { h: 'What is built in', p: 'Real buttons and radio buttons, visible focus outlines, text of at least 16px, high contrast colour pairs, status messages announced politely, a skip link, and a search box that follows the ARIA combobox pattern. Animation stops if your device is set to reduce motion, and Kelle\'s words appear straight away.' },
  { h: 'Known limits', p: 'The downloadable PDF summary is plain and not a tagged accessible PDF. The JSON export is a data file. If you need your summary in another format, ask your coach or administrator.' },
  { h: 'Testing', p: 'This build has had automated accessibility checks. [Organisation to add: date and method of any manual or assistive technology testing.]' },
  { h: 'Tell us about a barrier', p: '[Organisation to add: contact name, email or form, and expected response time.]' }
];

/* ==========================================================================
   SUGGESTED FITS (used by "Give me a starting point" when rating options)
   --------------------------------------------------------------------------
   A rough, general pattern for each area of work, NOT a fact about any one job.
   Learners can change every suggestion. Review and correct these with your own
   subject experts before launch.
     values : values that often show up strongly in this kind of work
     needs  : tile texts from KC.CTX_GROUPS that often fit this kind of work
     cons   : things from KC.VALUES_AVOID that often come with it
     p, s   : strengths categories (primary and secondary) from activities.js
   ========================================================================== */
KC.FAMILY_TAGS = {
  biz: { values: ['Achievement', 'Influence', 'Prosperity', 'Authority', 'Recognition', 'Status', 'Control', 'Financial security'],
         needs: ['An income that meets my target', 'Clear progression', 'Room to earn more over time', 'A hybrid mix', 'Leading or managing others', 'Mostly team-based', 'Fast-paced'],
         cons: ['Lots of meetings', 'Pressure', 'Constant targets', 'Office politics'],
         p: ['Leadership and Entrepreneurship', 'Administrative and Operational'], s: ['Interpersonal and Social', 'Thinking and Analysis'] },
  creative: { values: ['Artistic creativity', 'Freedom and independence', 'Variety and choice', 'Recognition', 'Fun', 'Autonomy'],
         needs: ['Creative freedom', 'Varied days', 'Flexible hours', 'A hybrid mix', 'Work from home', 'Seasonal or project-based'],
         cons: ['Unpredictable hours', 'Job insecurity', 'Constant targets'],
         p: ['Creative and Artistic'], s: ['Interpersonal and Social', 'Leadership and Entrepreneurship'] },
  tech: { values: ['Intellectual challenge', 'Learning and growth', 'Autonomy', 'Financial security', 'Prosperity'],
         needs: ['Work from home', 'A hybrid mix', 'Flexible hours', 'Mostly independent', 'Training provided', 'Room to earn more over time'],
         cons: ['Being stuck at a desk', 'Constant change', 'Isolation'],
         p: ['Thinking and Analysis'], s: ['Administrative and Operational'] },
  people: { values: ['Helping others', 'Community activity', 'Impact on society', 'Friendship', 'Belonging', 'Learning and growth', 'Integrity'],
         needs: ['Lots of people contact', 'Makes a difference to others', 'Mostly team-based', 'Training provided', 'Mentoring available', 'Uses my existing experience'],
         cons: ['A heavy workload', 'Dealing with upset customers', 'Conflict'],
         p: ['Interpersonal and Social'], s: ['Leadership and Entrepreneurship', 'Creative and Artistic'] },
  health: { values: ['Helping others', 'Physical health', 'Spiritual and emotional health', 'Impact on society', 'Safety and security'],
         needs: ['Makes a difference to others', 'Lots of people contact', 'Physically active', 'Training provided', 'A stable contract'],
         cons: ['Being on call', 'A heavy workload', 'Unpredictable hours'],
         p: ['Interpersonal and Social'], s: ['Manual and Process'] },
  finance: { values: ['Financial security', 'Stability and routine', 'Integrity', 'Ethical standards', 'Prosperity'],
         needs: ['A stable contract', 'Regular, predictable hours', 'A clear routine', 'Based in an office or on site', 'Good benefits and holiday', 'Clear progression'],
         cons: ['Repetitive tasks', 'Being stuck at a desk', 'Pressure'],
         p: ['Administrative and Operational'], s: ['Thinking and Analysis'] },
  trades: { values: ['Physical challenge', 'Autonomy', 'Achievement', 'Freedom and independence', 'Financial security'],
         needs: ['Physically active', 'Apprenticeship or on-the-job training', 'Mostly outdoors', 'Varied days', 'Working directly with clients or customers', 'Quick to qualify'],
         cons: ['Unpredictable hours', 'Being on call'],
         p: ['Manual and Process'], s: ['Administrative and Operational'] },
  outdoors: { values: ['Peace', 'Physical health', 'Impact on society', 'Adventure', 'Learning and growth', 'Ethical standards'],
         needs: ['Mostly outdoors', 'Physically active', 'Calm and steady', 'Makes a difference to others', 'Varied days'],
         cons: ['Low pay', 'Being stuck at a desk'],
         p: ['Thinking and Analysis'], s: ['Manual and Process'] },
  service: { values: ['Fun', 'Variety and choice', 'Friendship', 'Travel', 'Excitement'],
         needs: ['Lots of people contact', 'Working directly with clients or customers', 'Fast-paced', 'Varied days', 'Entry level friendly', 'Some travel for work'],
         cons: ['Dealing with upset customers', 'Unpredictable hours', 'Low pay'],
         p: ['Interpersonal and Social'], s: ['Leadership and Entrepreneurship'] },
  public: { values: ['Impact on society', 'Community activity', 'Helping others', 'Ethical standards', 'Integrity', 'Legacy'],
         needs: ['Makes a difference to others', 'An employer whose values fit mine', 'Mostly team-based', 'Good benefits and holiday', 'A stable contract'],
         cons: ['Low pay', 'A heavy workload', 'Rigid rules'],
         p: ['Interpersonal and Social'], s: ['Administrative and Operational'] },
  self: { values: ['Autonomy', 'Freedom and independence', 'Control', 'Achievement', 'Variety and choice', 'Prosperity', 'Legacy'],
         needs: ['I set my own prices', 'Building something of my own', 'Flexible hours', 'Work from home', 'Mostly independent', 'Low start-up cost', 'Creative freedom'],
         cons: ['Job insecurity', 'Unpredictable hours', 'Isolation', 'Constant targets'],
         p: ['Leadership and Entrepreneurship'], s: ['Creative and Artistic', 'Interpersonal and Social'] }
};

/* ==========================================================================
   COACH VIEW: questions a coach or facilitator could bring to a conversation.
   Edit freely. They are prompts for curiosity, never assessments.
   ========================================================================== */
KC.COACH_QS = [
  { h: 'About what matters', qs: ['Which of these values would you keep if you could only keep one?', 'Where do you notice a gap between what matters and what your week looks like?', 'What would change for you if one unmet value moved a little?'] },
  { h: 'About direction and strengths', qs: ['When have you last been so absorbed in something that time passed quickly?', 'Which strength do you want to use more, and which would you happily set down?', 'What would success look like a year from now, in your own words?'] },
  { h: 'About options and next steps', qs: ['Which option on the list surprised you, and why?', 'Who do you know, or could you meet, who already does one of these?', 'What is the smallest step you could take this month, and what might get in the way?'] }
];

/* ==========================================================================
   COACH VIEW EXPLAINER (plain words, shown in the "What is coach view?" window)
   ========================================================================== */
KC.COACH_INFO = [
  { h: 'What it is', p: 'Coach view is a read-only page for a coach, mentor or facilitator. It lays one learner\'s answers out on a single page, with questions that could start a conversation. It is not a score, a test result or an assessment.' },
  { h: 'Who sees what', p: 'Nobody sees your answers unless you choose to share them. If you are a learner, the summary page has an "Open coach view" button so you can preview it, and an "Export JSON" button for a file you can send to your coach.' },
  { h: 'If you are the coach', p: 'Ask the learner for their JSON file, then choose "Open a learner file". It opens on your screen only. It does not change the learner\'s progress or send anything anywhere, and you can print the page.' }
];
