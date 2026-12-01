/**
 * Physics Academy — GATE 2027 General Aptitude (GA) Mock Tests 01–05
 * Official GATE GA pattern: Q1–Q5 carry 1 mark (-1/3 negative), Q6–Q10 carry 2 marks (-2/3 negative), Total = 15 marks.
 * Mock Tests 06–20 remain Coming Soon placeholders.
 */
(function (global) {
  'use strict';

  function qItem(num, subj, topic, marks, neg, question, opts, correctIdx, formulas, concept, stepwise) {
    return {
      number: num,
      type: 'MCQ',
      section: num <= 5 ? '1-Mark Questions (Q1–Q5)' : '2-Mark Questions (Q6–Q10)',
      subject: subj,
      topic: topic,
      difficulty: num <= 5 ? 'Foundation' : 'Moderate',
      marks: marks,
      negMarks: neg,
      question: question,
      options: opts,
      correctIndex: correctIdx,
      relevantFormulas: formulas,
      conceptualExplanation: concept,
      stepwiseSolution: stepwise
    };
  }

  const M1 = 1;
  const N1 = 1 / 3;
  const M2 = 2;
  const N2 = 2 / 3;

  global.GATE_GA_MOCK_TESTS_DATA = {
    'gate-ga-mock-2027__mock-01': {
      title: 'GATE GA Mock Test 01',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Subject-Verb Agreement', M1, N1,
          'Neither the instructions on the box nor the label on the bottle ______ the correct storage temperature.',
          ['mention', 'mentions', 'mentioning', 'have mentioned'], 1,
          'Rule of proximity for correlative conjunctions: $\\text{Neither } A \\text{ nor } B + \\text{Verb agrees with } B$.',
          'When two subjects are joined by "neither ... nor", the verb agrees with the nearer subject.',
          'The nearer subject is "the label on the bottle" (singular). Therefore, the singular verb **mentions** is required. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Vocabulary in Context', M1, N1,
          'In the sentence “The new timetable leaves little *margin* for delay,” the word *margin* most nearly means ______.',
          ['the boundary of a printed page', 'the difference between cost and selling price', 'the time available to absorb an unexpected delay', 'the distance remaining in a journey'], 2,
          '',
          'Contextual meaning of "margin" in scheduling.',
          'In a timetable context, "margin for delay" refers to buffer or leeway time available to absorb an unexpected delay without disrupting the schedule. Correct option: **(C)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Ratios & Unit Conversion', M1, N1,
          'A map has a scale of $1:25{,}000$. A straight road measures $6.4\\ \\mathrm{cm}$ on the map. What is its actual length?',
          ['$0.16\\ \\mathrm{km}$', '$0.64\\ \\mathrm{km}$', '$1.60\\ \\mathrm{km}$', '$16.0\\ \\mathrm{km}$'], 2,
          '$$\\text{Actual length} = \\text{Map length} \\times \\text{Scale factor},\\quad 1\\ \\mathrm{km} = 10^5\\ \\mathrm{cm}$$',
          'Multiply the map distance by the scale factor and convert centimetres to kilometres.',
          '$$\\text{Actual length} = 6.4\\ \\mathrm{cm} \\times 25{,}000 = 160{,}000\\ \\mathrm{cm}$$\n$$\\text{Actual length in km} = \\frac{160{,}000}{100{,}000} = 1.60\\ \\mathrm{km}$$\nCorrect option: **(C)**.'
        ),
        qItem(4, 'Analytical Aptitude', 'Deductive Logic', M1, N1,
          'Every sample stored in Cabinet P has a blue label. One sample on a technician’s desk has a blue label. Which statement follows with certainty?',
          ['The sample on the desk came from Cabinet P.', 'Every blue-labelled sample came from Cabinet P.', 'The sample on the desk could never have been in Cabinet P.', 'The label alone is insufficient to determine whether the sample came from Cabinet P.'], 3,
          '$P \\implies B$ does not imply $B \\implies P$.',
          'Affirming the consequent is a logical fallacy; blue-labelled samples could also exist outside Cabinet P.',
          'From "All samples in P have a blue label", we cannot conclude that every blue-labelled sample came from P. Thus, the blue label alone is insufficient. Correct option: **(D)**.'
        ),
        qItem(5, 'Spatial Aptitude', '2D Rotation', M1, N1,
          'A transparent sheet carries an arrow pointing north-east. The sheet is rotated $90^\\circ$ clockwise in its own plane. In which direction does the arrow now point?',
          ['North-west', 'South-east', 'South-west', 'North-east'], 1,
          'North-East ($45^\\circ$ from North) $+ 90^\\circ$ clockwise $= 135^\\circ$ from North (South-East).',
          'A $90^\\circ$ clockwise rotation shifts each cardinal/intercardinal direction by one quadrant clockwise.',
          'Rotating North-East by $90^\\circ$ clockwise moves it across East to **South-east**. Correct option: **(B)**.'
        ),
        qItem(6, 'Analytical Aptitude', 'Data Interpretation & Inference', M2, N2,
          'A bus operator changed the departure time of its morning service from 8:00 a.m. to 8:15 a.m. Average daily ridership on that service rose from 40 in June to 52 in July. A nearby college also reopened on 1 July. Which conclusion is supported by this information?',
          ['The timetable change alone attracted 12 additional passengers per day.', 'The college reopening alone caused the increase.', 'Average ridership rose by 30%, but the figures do not establish how much either change contributed.', 'Exactly 12 college students travelled on the service each day in July.'], 2,
          '$$\\text{Percentage increase} = \\frac{52 - 40}{40} \\times 100\\% = 30\\%$$',
          'Two concurrent changes occurred (timetable shift and college reopening), so causality cannot be isolated from totals alone.',
          '$$\\text{Percentage rise} = \\frac{12}{40} \\times 100\\% = 30\\%$$\nBecause both the timetable change and the college reopening happened at the same time, the data do not establish how much either factor contributed individually. Correct option: **(C)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Conditional Probability', M2, N2,
          'Two machines produce identical components. Their outputs during one shift are shown below.\n\n| Machine | Components produced | Percentage passing inspection |\n|---|---:|---:|\n| P | 120 | 90% |\n| Q | 80 | 75% |\n\nIf one component is chosen at random from all components that passed inspection, what is the probability that machine Q produced it?',
          ['$\\dfrac{3}{8}$', '$\\dfrac{5}{14}$', '$\\dfrac{2}{5}$', '$\\dfrac{3}{10}$'], 1,
          '$$P(Q \\mid \\text{Pass}) = \\frac{N(Q \\cap \\text{Pass})}{N(P \\cap \\text{Pass}) + N(Q \\cap \\text{Pass})}$$',
          'Compute the number of passing components from each machine and apply conditional probability.',
          '$$N(P \\cap \\text{Pass}) = 120 \\times 0.90 = 108$$\n$$N(Q \\cap \\text{Pass}) = 80 \\times 0.75 = 60$$\n$$\\text{Total passing} = 108 + 60 = 168$$\n$$P(Q \\mid \\text{Pass}) = \\frac{60}{168} = \\frac{5}{14}$$\nCorrect option: **(B)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Mensuration & Quadratic Equations', M2, N2,
          'A rectangular courtyard is $18\\ \\mathrm{m}$ long and $12\\ \\mathrm{m}$ wide. A path of uniform width runs along all four sides, entirely inside the courtyard. The uncovered central rectangle has an area of $112\\ \\mathrm{m^2}$. What is the width of the path?',
          ['$1\\ \\mathrm{m}$', '$1.5\\ \\mathrm{m}$', '$2\\ \\mathrm{m}$', '$4\\ \\mathrm{m}$'], 2,
          '$$(L - 2w)(W - 2w) = A_{\\text{inner}}$$',
          'Subtract $2w$ from both length and width for a uniform inner border of width $w$.',
          '$$(18 - 2w)(12 - 2w) = 112$$\n$$4(9 - w)(6 - w) = 112 \\implies (9 - w)(6 - w) = 28$$\n$$w^2 - 15w + 54 = 28 \\implies w^2 - 15w + 26 = 0$$\n$$(w - 2)(w - 13) = 0$$\nSince $2w < 12$, $w = 2\\ \\mathrm{m}$. Correct option: **(C)**.'
        ),
        qItem(9, 'Analytical Aptitude', 'Linear Ordering', M2, N2,
          'Four presentations, P, Q, R and S, occupy four consecutive time slots, one presentation per slot. Q is immediately after P. R is earlier than P. S is later than Q. Which presentation occupies the third slot?',
          ['P', 'Q', 'R', 'S'], 1,
          '',
          'Combine the ordering constraints to determine the unique sequence.',
          'Q is immediately after P gives the block $(P, Q)$. R is earlier than P places R before $(P, Q)$, and S is later than Q places S after $(P, Q)$. The unique order is **R, P, Q, S**. Thus, the third slot is **Q**. Correct option: **(B)**.'
        ),
        qItem(10, 'Spatial Aptitude', 'Symmetry in Grids', M2, N2,
          'In a $4\\times4$ grid, rows are numbered from top to bottom and columns from left to right. Only cells $(1,2)$ and $(2,1)$ are black. What is the minimum number of additional cells that must be coloured black so that both the horizontal and vertical centre lines become lines of symmetry?',
          ['2', '4', '6', '8'], 2,
          'Horizontal symmetry: $(r, c) \\leftrightarrow (5-r, c)$; Vertical symmetry: $(r, c) \\leftrightarrow (r, 5-c)$.',
          'Each cell generates a 4-cell symmetry orbit under reflections across both centre lines.',
          'Orbit of $(1,2)$: $\\{(1,2), (1,3), (4,2), (4,3)\\}$ (4 cells).\nOrbit of $(2,1)$: $\\{(2,1), (2,4), (3,1), (3,4)\\}$ (4 cells).\nTotal black cells required $= 4 + 4 = 8$. Since 2 are already black, minimum additional cells $= 8 - 2 = 6$. Correct option: **(C)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-02': {
      title: 'GATE GA Mock Test 02',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Tenses', M1, N1,
          'By the time the second observer arrived, the first observer ______ the reading.',
          ['already records', 'has already recording', 'will already record', 'had already recorded'], 3,
          '',
          'Past perfect tense describes an action completed before another past action.',
          'Since "arrived" is in the simple past, the earlier completed action takes the past perfect **had already recorded**. Correct option: **(D)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Analogy', M1, N1,
          'A *thermometer* is to *temperature* as an *odometer* is to ______.',
          ['distance travelled', 'speed at an instant', 'time elapsed', 'direction of motion'], 0,
          '',
          'Instrument-to-measured-quantity analogy.',
          'A thermometer measures temperature; an odometer measures **distance travelled**. Correct option: **(A)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Logarithms', M1, N1,
          'Two positive numbers $a$ and $b$ satisfy $\\log_{10}a=2$ and $\\log_{10}b=3$. What is $\\log_{10}(a^2b)$?',
          ['5', '6', '7', '12'], 2,
          '$$\\log_{10}(a^2b) = 2\\log_{10}a + \\log_{10}b$$',
          'Apply product and power laws of logarithms.',
          '$$\\log_{10}(a^2b) = 2(2) + 3 = 4 + 3 = 7$$\nCorrect option: **(C)**.'
        ),
        qItem(4, 'Analytical Aptitude', 'Number Series', M1, N1,
          'A display shows the sequence $3, 4, 7, 12, 19,\\ldots$. The differences between consecutive terms are successive positive odd integers starting with 1. What is the next term?',
          ['26', '27', '28', '30'], 2,
          '$$a_{n+1} = a_n + (2n - 1)$$',
          'Add the next odd integer in the difference sequence.',
          'Differences: $4-3=1$, $7-4=3$, $12-7=5$, $19-12=7$.\nThe next difference is $9$, so the next term is $19 + 9 = 28$. Correct option: **(C)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Coordinate Transformations', M1, N1,
          'A point at $(-3,2)$ is first reflected in the $y$-axis and then translated 4 units downward. What are its final coordinates?',
          ['$(3,-2)$', '$(-3,-2)$', '$(3,6)$', '$(-2,3)$'], 0,
          '$$(x, y) \\xrightarrow{\\text{reflect } y\\text{-axis}} (-x, y) \\xrightarrow{\\text{down } 4} (-x, y-4)$$',
          'Reflection in the $y$-axis negates the $x$-coordinate; downward translation subtracts from $y$.',
          '$(-3, 2) \\xrightarrow{\\text{reflect } y\\text{-axis}} (3, 2) \\xrightarrow{\\text{down } 4} (3, 2 - 4) = (3, -2)$.\nCorrect option: **(A)**.'
        ),
        qItem(6, 'Verbal Aptitude', 'Sentence Rearrangement', M2, N2,
          'Arrange the following sentences to form a coherent paragraph.\n\nP. That difference prompted the team to check the two clocks.\nQ. Two sensors recorded the same flash of light.\nR. After correcting the clock settings, the recorded times agreed.\nS. Their recorded arrival times, however, differed by one second.',
          ['Q, P, S, R', 'S, Q, R, P', 'Q, S, P, R', 'P, R, Q, S'], 2,
          '',
          'Trace chronological cause-and-effect links.',
          'Q introduces the two sensors; S introduces the 1-second difference ("however"); P refers to "That difference"; R concludes with the correction. Order: **Q, S, P, R**. Correct option: **(C)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Pie Charts & Percentages', M2, N2,
          'A pie chart represents a household’s monthly expenditure of ₹36,000. Rent occupies a sector of $120^\\circ$, and food occupies a sector of $90^\\circ$. The following month, rent stays the same, food expenditure rises by 20%, and all other expenditures stay the same. What fraction of the new total expenditure is spent on food?',
          ['$\\dfrac{1}{4}$', '$\\dfrac{2}{7}$', '$\\dfrac{3}{10}$', '$\\dfrac{1}{3}$'], 1,
          '$$\\text{Food}_0 = \\frac{90^\\circ}{360^\\circ} \\times 36{,}000,\\quad \\text{New fraction} = \\frac{\\text{Food}_1}{\\text{Total}_1}$$',
          'Calculate original food expenditure, its 20% increase, and the updated total expenditure.',
          '$$\\text{Food}_0 = \\frac{90}{360} \\times 36{,}000 = ₹9{,}000$$\n$$\\text{Increase in food} = 0.20 \\times 9{,}000 = ₹1{,}800$$\n$$\\text{Food}_1 = 9{,}000 + 1{,}800 = ₹10{,}800$$\n$$\\text{Total}_1 = 36{,}000 + 1{,}800 = ₹37{,}800$$\n$$\\text{Fraction} = \\frac{10{,}800}{37{,}800} = \\frac{108}{378} = \\frac{2}{7}$$\nCorrect option: **(B)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Combinatorics', M2, N2,
          'A committee of three is chosen from four designers and three engineers. In how many ways can it be formed if it must include at least one person from each profession?',
          ['18', '24', '30', '35'], 2,
          '$$\\text{Valid} = \\binom{7}{3} - \\binom{4}{3} - \\binom{3}{3}$$',
          'Subtract all-designer and all-engineer committees from the total 3-person committees.',
          '$$\\binom{7}{3} = 35,\\quad \\binom{4}{3} = 4,\\quad \\binom{3}{3} = 1$$\n$$\\text{Valid committees} = 35 - 4 - 1 = 30$$\nCorrect option: **(C)**.'
        ),
        qItem(9, 'Analytical Aptitude', 'Truth-Teller Logic', M2, N2,
          'Exactly one of three statements about a missing key is true. The key is in exactly one of drawers P, Q and R.\n\n- Statement I. The key is in P.\n- Statement II. The key is in Q.\n- Statement III. The key is outside P.\n\nWhich conclusion follows?',
          ['The key must be in P.', 'The key must be in Q.', 'The key must be in R.', 'The key may be in P or R.'], 3,
          '',
          'Test each of the three possible drawer locations against the condition that exactly one statement is true.',
          '- If key is in P: I is True, II is False, III is False (1 True — valid).\n- If key is in Q: I is False, II is True, III is True (2 True — invalid).\n- If key is in R: I is False, II is False, III is True (1 True — valid).\nHence the key may be in **P or R**. Correct option: **(D)**.'
        ),
        qItem(10, 'Spatial Aptitude', 'Paper Folding & Punching', M2, N2,
          'A square sheet is folded in half by bringing its left edge onto its right edge. It is then folded in half by bringing its bottom edge onto its top edge. A single small circular hole is punched through all layers, away from the edges and fold lines. On unfolding, the four hole centres are the vertices of which shape in every case?',
          ['A rectangle, possibly a square', 'A square in every case', 'A rhombus with no right angles', 'A trapezium with exactly one pair of parallel sides'], 0,
          '',
          'Orthogonal reflections across the vertical and horizontal midlines produce a rectangle; it is a square only when the punch is equidistant from both fold lines.',
          'Reflecting a point $(x_0, y_0)$ across both perpendicular fold lines $x = a$ and $y = b$ yields four vertices $(\\pm d_x + a, \\pm d_y + b)$, which always form a **rectangle** (and a square only if $d_x = d_y$). Correct option: **(A)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-03': {
      title: 'GATE GA Mock Test 03',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Prepositions', M1, N1,
          'Choose the word that best completes the sentence. “The two measurements are consistent ______ each other, although they were obtained using different instruments.”',
          ['at', 'by', 'with', 'from'], 2,
          '',
          'Standard prepositional collocation: "consistent with".',
          'The correct idiom is **consistent with**. Correct option: **(C)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Idioms', M1, N1,
          'The manager said, “Let us *leave the door open* for a second trial.” What did the manager mean?',
          ['Start the second trial immediately.', 'Keep a second trial as a possible future choice.', 'Conduct the trial outdoors.', 'Allow everyone to enter the trial room.'], 1,
          '',
          'Meaning of the idiom "leave the door open".',
          '"Leave the door open" means to keep an option or possibility available for the future. Correct option: **(B)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Numerical Estimation', M1, N1,
          'Which of the following is closest to $\\dfrac{49.8\\times20.2}{9.9}$?',
          ['10', '50', '100', '200'], 2,
          '$$\\frac{49.8 \\times 20.2}{9.9} \\approx \\frac{50 \\times 20}{10}$$',
          'Round each factor to the nearest convenient integer.',
          '$$\\frac{49.8 \\times 20.2}{9.9} \\approx \\frac{50 \\times 20}{10} = 100$$\n(Exact value $\\approx 101.61$, closest to $100$). Correct option: **(C)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Mean & Median', M1, N1,
          'Five readings, in increasing order, are $4,7,x,13,18$. Their mean is 10. What is their median?',
          ['7', '8', '9', '10'], 1,
          '$$\\text{Mean} = \\frac{\\sum x_i}{5} = 10$$',
          'Solve for $x$ from the mean; since the 5 readings are sorted, $x$ is the median.',
          '$$\\frac{4 + 7 + x + 13 + 18}{5} = 10 \\implies 42 + x = 50 \\implies x = 8$$\nSince the sorted list has 5 values, the middle (3rd) value is $x = 8$. Correct option: **(B)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Rotational Symmetry', M1, N1,
          'A square tile has one diagonal drawn from its top-left corner to its bottom-right corner. Through what smallest positive angle can the tile be rotated about its centre so that both its outline and its drawn diagonal coincide with their original positions?',
          ['$45^\\circ$', '$90^\\circ$', '$180^\\circ$', '$360^\\circ$'], 2,
          '',
          'A $90^\\circ$ rotation maps the top-left–bottom-right diagonal to the other diagonal; $180^\\circ$ maps it onto itself.',
          'Rotating by $180^\\circ$ swaps the top-left and bottom-right corners, so both the square outline and the drawn diagonal coincide with their original positions. Correct option: **(C)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Percentage Change', M2, N2,
          'A library introduced online renewal of books in April. In March, 80 of 400 borrowed books were returned late. In April, 90 of 600 borrowed books were returned late. Which statement follows from these figures?',
          ['Both the number and the percentage of late returns increased.', 'The number of late returns increased, but the percentage fell by 5 percentage points.', 'The percentage of late returns fell by 10 percentage points.', 'Online renewal caused every borrower to return books earlier.'], 1,
          '$$\\text{Rate}_{\\text{Mar}} = \\frac{80}{400}\\times 100\\%,\\quad \\text{Rate}_{\\text{Apr}} = \\frac{90}{600}\\times 100\\%$$',
          'Compare both absolute counts and percentage rates.',
          'Late count rose from $80$ to $90$.\nMarch rate $= \\frac{80}{400} \\times 100\\% = 20\\%$.\nApril rate $= \\frac{90}{600} \\times 100\\% = 15\\%$.\nThe percentage fell by $20\\% - 15\\% = 5$ percentage points. Correct option: **(B)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Graphical Analysis & Speed', M2, N2,
          'On a distance–time graph, a vehicle’s journey is represented by straight segments joining the points $(0,0)$, $(2,80)$, $(3,80)$ and $(5,200)$. The horizontal coordinate is elapsed time in hours, and the vertical coordinate is cumulative distance in kilometres. What is the average speed during the time the vehicle is moving?',
          ['$40\\ \\mathrm{km/h}$', '$45\\ \\mathrm{km/h}$', '$50\\ \\mathrm{km/h}$', '$60\\ \\mathrm{km/h}$'], 2,
          '$$v_{\\text{avg, moving}} = \\frac{\\text{Total distance}}{\\text{Total moving time}}$$',
          'Exclude the stationary interval where distance stays constant at $80\\ \\mathrm{km}$.',
          'From $t=2$ to $t=3$, distance stays at $80\\ \\mathrm{km}$ (vehicle is stationary for $1\\ \\mathrm{h}$).\nMoving time $= (2 - 0) + (5 - 3) = 4\\ \\mathrm{h}$.\nTotal distance $= 200\\ \\mathrm{km}$.\n$$v_{\\text{avg, moving}} = \\frac{200}{4} = 50\\ \\mathrm{km/h}$$\nCorrect option: **(C)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Conditional Probability', M2, N2,
          'A box contains three red discs and two blue discs. Two discs are drawn at random without replacement. Given that at least one of the two discs is blue, what is the probability that both are blue?',
          ['$\\dfrac{1}{10}$', '$\\dfrac{1}{7}$', '$\\dfrac{1}{5}$', '$\\dfrac{2}{7}$'], 1,
          '$$P(BB \\mid \\ge 1\\ B) = \\frac{\\binom{2}{2}}{\\binom{5}{2} - \\binom{3}{2}}$$',
          'Use the reduced sample space where at least one disc is blue.',
          'Total ways to draw 2 discs $= \\binom{5}{2} = 10$.\nWays with no blue (both red) $= \\binom{3}{2} = 3$.\nWays with at least one blue $= 10 - 3 = 7$.\nWays with both blue $= \\binom{2}{2} = 1$.\n$$P = \\frac{1}{7}$$\nCorrect option: **(B)**.'
        ),
        qItem(9, 'Analytical Aptitude', 'Conditional Logic', M2, N2,
          'A workshop uses the following rules. Every instrument that fails the accuracy test is recalibrated. Every recalibrated instrument is tested again. Instrument K was tested exactly once. Which conclusion follows with certainty?',
          ['K failed the accuracy test.', 'K was recalibrated exactly once.', 'K did not fail the accuracy test.', 'Every instrument tested twice failed its first test.'], 2,
          '$\\text{Fail} \\implies \\text{Recalibrated} \\implies \\text{Tested again}$.',
          'Apply the contrapositive: not tested again implies not recalibrated, which implies did not fail.',
          'If K had failed the accuracy test, it would have been recalibrated and tested again (at least twice). Since K was tested only once, K **did not fail the accuracy test**. Correct option: **(C)**.'
        ),
        qItem(10, 'Spatial Aptitude', 'Cube Cutting', M2, N2,
          'A solid cube has each of its six faces painted. It is then cut into $4\\times4\\times4$ equal small cubes. How many small cubes have exactly two painted faces?',
          ['8', '16', '24', '32'], 2,
          '$$N_{2\\text{-faces}} = 12(n - 2)$$',
          'Cubes with exactly two painted faces lie along the 12 edges, excluding the 2 corners on each edge.',
          'For $n = 4$:\n$$N_{2\\text{-faces}} = 12(4 - 2) = 12 \\times 2 = 24$$\nCorrect option: **(C)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-04': {
      title: 'GATE GA Mock Test 04',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Articles', M1, N1,
          'Choose the articles that correctly complete the sentence. “The committee requested ______ one-page report and ______ estimate of the cost.”',
          ['an, a', 'a, an', 'an, an', 'a, a'], 1,
          '',
          'Article choice depends on initial pronunciation sound, not spelling.',
          '"one-page" begins with a consonant /w/ sound, so it takes **a**. "estimate" begins with a vowel sound, so it takes **an**. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          '“The speaker’s reply was *evasive*.” Which option best expresses the meaning of the sentence?',
          ['The speaker answered the question in great detail.', 'The speaker repeated the question more clearly.', 'The speaker avoided giving a direct answer.', 'The speaker admitted an error immediately.'], 2,
          '',
          'Meaning of "evasive".',
          '*Evasive* means tending to avoid commitment or self-revelation, especially by not answering directly. Correct option: **(C)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Percentages', M1, N1,
          'The number of seats in a hall is increased by 25%. By what percentage must the new number be reduced to restore the original number?',
          ['15%', '20%', '25%', '30%'], 1,
          '$$\\text{Required reduction} = \\frac{r}{100 + r} \\times 100\\%$$',
          'Express the reduction relative to the increased value.',
          'Let original seats $= 100$. New seats $= 125$.\n$$\\text{Reduction} = \\frac{125 - 100}{125} \\times 100\\% = \\frac{25}{125} \\times 100\\% = 20\\%$$\nCorrect option: **(B)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Algebraic Identities', M1, N1,
          'A rule maps each ordered pair $(a,b)$ to $a^2-b^2$. Which pair has the same output as $(7,5)$?',
          ['$(6,4)$', '$(8,6)$', '$(5,1)$', '$(5,3)$'], 2,
          '$$f(a, b) = a^2 - b^2$$',
          'Evaluate $7^2 - 5^2$ and compare with each option.',
          '$$f(7, 5) = 7^2 - 5^2 = 49 - 25 = 24$$\nFor $(5, 1)$: $5^2 - 1^2 = 25 - 1 = 24$.\nCorrect option: **(C)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Scaling of Area', M1, N1,
          'A flat shape is enlarged uniformly until its perimeter becomes three times its original perimeter. What is the ratio of its new area to its original area?',
          ['$3:1$', '$6:1$', '$9:1$', '$27:1$'], 2,
          '$$\\frac{A_{\\text{new}}}{A_{\\text{orig}}} = k^2$$',
          'For uniform scaling by linear factor $k$, area scales by $k^2$.',
          'Since perimeter scales by $k = 3$, area scales by $k^2 = 3^2 = 9$. Ratio is **$9:1$**. Correct option: **(C)**.'
        ),
        qItem(6, 'Analytical Aptitude', 'Survey Inference', M2, N2,
          'A town surveyed people who had used its new cycle lane at least once. Of the respondents, 72% said the lane made their journeys easier. Which statement is justified by the survey?',
          ['At least 72% of all town residents use the cycle lane.', 'Exactly 72% of all cyclists in the town find the lane useful.', 'Most respondents said the lane made their journeys easier.', 'The new lane reduced average travel time in the town by 72%.'], 2,
          '',
          'Conclusions from a sample survey apply strictly to the respondents unless broader representativeness is established.',
          'Since 72% (> 50%) of respondents reported easier journeys, it is justified that **most respondents said the lane made their journeys easier**. Correct option: **(C)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Pipes & Cisterns', M2, N2,
          'A tank is initially $\\tfrac{1}{4}$ full. Tap P alone can fill the entire empty tank in 6 hours. A drain alone can empty the full tank in 12 hours. Both operate at constant rates. If the tap and the drain are opened together, how long will the tank take to become full?',
          ['4 hours 30 minutes', '6 hours', '9 hours', '12 hours'], 2,
          '$$\\text{Net rate} = \\frac{1}{6} - \\frac{1}{12},\\quad t = \\frac{\\text{Remaining fraction}}{\\text{Net rate}}$$',
          'Subtract the drain rate from the filling rate and divide into the remaining $3/4$ capacity.',
          '$$\\text{Net filling rate} = \\frac{1}{6} - \\frac{1}{12} = \\frac{1}{12}\\ \\text{tank/hour}$$\nRemaining capacity to fill $= 1 - \\frac{1}{4} = \\frac{3}{4}$.\n$$t = \\frac{3/4}{1/12} = \\frac{3}{4} \\times 12 = 9\\ \\text{hours}$$\nCorrect option: **(C)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Permutations & Counting', M2, N2,
          'A three-digit code is formed using distinct digits chosen from $1,2,3,4,5$. The first digit must be smaller than the last digit. How many such codes are possible?',
          ['10', '20', '30', '60'], 2,
          '$$\\text{Count} = \\binom{5}{2} \\times 3$$',
          'Choose any 2 distinct digits for the first and last positions (their order is uniquely fixed by first < last), then choose the middle digit.',
          'Number of ways to pick 2 digits from 5 for first and last positions (with smaller first, larger last) $= \\binom{5}{2} = 10$.\nRemaining choices for the middle digit $= 3$.\nTotal codes $= 10 \\times 3 = 30$. Correct option: **(C)**.'
        ),
        qItem(9, 'Analytical Aptitude', 'Ordering Puzzles', M2, N2,
          'Four walkers, P, Q, R and S, finish a race at different times. Exactly one walker finishes between P and Q. R finishes immediately before Q. S finishes before P. Who finishes first?',
          ['P', 'Q', 'R', 'S'], 3,
          '',
          'Place R immediately before Q and ensure exactly one walker is between P and Q.',
          'Since R is immediately before Q, the end block is $(R, Q)$. For exactly one walker between P and Q, P must precede R, giving $(P, R, Q)$. Since S finishes before P, the full order is **S, P, R, Q**. Hence **S** finishes first. Correct option: **(D)**.'
        ),
        qItem(10, 'Spatial Aptitude', '3D Block Projections', M2, N2,
          'A solid is made by stacking unit cubes on a $2\\times2$ base. The table gives the number of cubes in each vertical stack. Each stack starts at the base and has no gaps.\n\n|  | Left | Right |\n|---|---:|---:|\n| Back row | 1 | 3 |\n| Front row | 2 | 1 |\n\nViewed horizontally from the front, how many unit squares are covered by the silhouette of the solid? Squares directly behind one another count only once.',
          ['3', '4', '5', '7'], 2,
          '$$\\text{Front silhouette area} = \\max(\\text{Left col}) + \\max(\\text{Right col})$$',
          'In each vertical column, the taller stack determines the visible height from the front.',
          'Left column height $= \\max(1, 2) = 2$.\nRight column height $= \\max(3, 1) = 3$.\nTotal unit squares in front silhouette $= 2 + 3 = 5$. Correct option: **(C)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-05': {
      title: 'GATE GA Mock Test 05',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Conjunctions', M1, N1,
          'Choose the conjunction that best completes the sentence. “______ the two routes are equal in length, the hill route takes longer to cycle.”',
          ['Unless', 'Although', 'Because', 'Until'], 1,
          '',
          'Concessive conjunction expressing contrast.',
          'The two clauses contrast equal length with longer cycling time, so **Although** is correct. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          'An editor asked a writer to *substantiate* a claim. Which action would best satisfy the request?',
          ['Repeat the claim in simpler language.', 'Replace the claim with a stronger one.', 'Provide evidence supporting the claim.', 'Move the claim to the opening paragraph.'], 2,
          '',
          'Meaning of "substantiate".',
          'To *substantiate* means to provide evidence to support or prove the truth of a claim. Correct option: **(C)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Exponential Growth', M1, N1,
          'A culture doubles in size every 3 hours. If it starts with $N$ cells, how many cells will it contain after 12 hours?',
          ['$4N$', '$8N$', '$12N$', '$16N$'], 3,
          '$$N(t) = N \\cdot 2^{t/T_d}$$',
          'Find the number of doubling periods in 12 hours.',
          'Number of doublings $= \\frac{12}{3} = 4$.\n$$N(12) = N \\cdot 2^4 = 16N$$\nCorrect option: **(D)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Mean & Median', M1, N1,
          'A weather station records rainfall of $0,0,3,7$ and $10\\ \\mathrm{mm}$ on five consecutive days. What is the difference between the mean daily rainfall and the median daily rainfall?',
          ['$0\\ \\mathrm{mm}$', '$1\\ \\mathrm{mm}$', '$2\\ \\mathrm{mm}$', '$4\\ \\mathrm{mm}$'], 1,
          '$$\\text{Mean} = \\frac{\\sum x_i}{5},\\quad |\\text{Mean} - \\text{Median}|$$',
          'Compute the mean and identify the middle value of the sorted list.',
          '$$\\text{Mean} = \\frac{0 + 0 + 3 + 7 + 10}{5} = \\frac{20}{5} = 4\\ \\mathrm{mm}$$\nSorted list: $0, 0, 3, 7, 10 \\implies \\text{Median} = 3\\ \\mathrm{mm}$.\nDifference $= 4 - 3 = 1\\ \\mathrm{mm}$. Correct option: **(B)**.'
        ),
        qItem(5, 'Spatial Aptitude', '3D Cube Rolling', M1, N1,
          'A cube rests on a table with face P on top and face Q at the front. It is rolled forward by a quarter turn so that face Q comes into contact with the table. Where is face P now?',
          ['At the back', 'At the front', 'On the top', 'On the bottom'], 1,
          '',
          'Rolling forward by $90^\\circ$ moves Front $\\to$ Bottom and Top $\\to$ Front.',
          'When rolled forward by a quarter turn, the front face (Q) moves to the bottom and the top face (P) moves **at the front**. Correct option: **(B)**.'
        ),
        qItem(6, 'Analytical Aptitude', 'Rule Application', M2, N2,
          'A notice reads, “A visitor may enter the archive only if accompanied by a staff member. On Mondays, the archive is closed to all visitors.” Meera, a visitor, arrived with a staff member on Monday. Which statement follows?',
          ['Meera may enter because she is accompanied.', 'Meera may enter if the staff member signs the register.', 'Meera cannot enter the archive on Monday.', 'Staff members themselves cannot enter on Monday.'], 2,
          '',
          'The Monday closure applies to all visitors unconditionally.',
          'On Mondays, the archive is closed to all visitors regardless of accompaniment. Since Meera is a visitor arriving on Monday, **Meera cannot enter the archive on Monday**. Correct option: **(C)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Weighted Average', M2, N2,
          'Three batches of notebooks are sold at the prices shown below.\n\n| Batch | Notebooks sold | Price per notebook |\n|---|---:|---:|\n| P | 20 | ₹30 |\n| Q | 30 | ₹40 |\n| R | 50 | ₹$x$ |\n\nThe average selling price over all 100 notebooks is ₹43 per notebook. What is $x$?',
          ['46', '48', '50', '52'], 2,
          '$$\\frac{20(30) + 30(40) + 50x}{100} = 43$$',
          'Equate total revenue to $100 \\times 43$ and solve for $x$.',
          '$$20(30) + 30(40) + 50x = 4300$$\n$$600 + 1200 + 50x = 4300$$\n$$50x = 2500 \\implies x = 50$$\nCorrect option: **(C)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Mensuration (Open Box)', M2, N2,
          'A rectangular sheet measures $20\\ \\mathrm{cm}\\times14\\ \\mathrm{cm}$. A square of side $2\\ \\mathrm{cm}$ is cut from each corner. The four sides are folded upward at right angles to make an open box. Neglecting the thickness of the sheet, what is the volume of the box?',
          ['$160\\ \\mathrm{cm^3}$', '$240\\ \\mathrm{cm^3}$', '$320\\ \\mathrm{cm^3}$', '$432\\ \\mathrm{cm^3}$'], 2,
          '$$V = (L - 2h)(W - 2h)h$$',
          'Each dimension loses $2h$ ($2 \\times 2\\ \\mathrm{cm}$) when corners of side $h=2\\ \\mathrm{cm}$ are folded up.',
          '$$L_{\\text{box}} = 20 - 2(2) = 16\\ \\mathrm{cm},\\quad W_{\\text{box}} = 14 - 2(2) = 10\\ \\mathrm{cm},\\quad h = 2\\ \\mathrm{cm}$$\n$$V = 16 \\times 10 \\times 2 = 320\\ \\mathrm{cm^3}$$\nCorrect option: **(C)**.'
        ),
        qItem(9, 'Analytical Aptitude', 'Iterative Sequence', M2, N2,
          'A device prints a row of symbols each minute. The first row contains one circle. To obtain the next row, it replaces every circle with one circle followed by one square, and every square with one circle. How many symbols does the fifth row contain?',
          ['5', '8', '10', '13'], 1,
          '$$O \\to OS,\\quad S \\to O \\implies L_n = L_{n-1} + L_{n-2}$$',
          'Track the number of circles and squares at each step (Fibonacci growth).',
          'Row 1: $O$ ($1$ symbol)\nRow 2: $OS$ ($2$ symbols)\nRow 3: $OSO$ ($3$ symbols)\nRow 4: $OSOOS$ ($5$ symbols)\nRow 5: $OSOOSOSO$ ($8$ symbols). Correct option: **(B)**.'
        ),
        qItem(10, 'Spatial Aptitude', 'Cube Nets', M2, N2,
          'Six equal squares form a net of a cube. Four squares labelled A, B, C and D lie in a straight horizontal row, in that order. Square E is attached directly above B, and square F is attached directly below C. When the net is folded into a cube, which pair of faces is opposite?',
          ['A and D', 'B and E', 'C and F', 'E and F'], 3,
          '',
          'Four squares in a row form the 4 lateral faces; the squares attached above and below fold into the top and bottom faces.',
          'Folding A, B, C, D into a loop makes A opposite C and B opposite D. Square E (above B) becomes the top face and square F (below C) becomes the bottom face, so **E and F** are opposite. Correct option: **(D)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-06': {
      title: 'GATE GA Mock Test 06',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary in Context', M1, N1,
          '“The first draft was *fairly* accurate, but the editor wanted the figures checked.” Which word can replace *fairly* without changing its meaning in this sentence?',
          ['Impartially', 'Reasonably', 'Equally', 'Lawfully'], 1,
          '',
          'In this context, "fairly" is an adverb of degree meaning moderately or reasonably.',
          'Replacing "fairly" with **Reasonably** preserves the intended meaning ("moderately accurate"). Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Modifiers', M1, N1,
          'Choose the sentence in which the opening phrase clearly describes the person who performed the action.',
          ['Crossing the courtyard, the bell rang twice.', 'Crossing the courtyard, the gate came into view.', 'Crossing the courtyard, a notebook fell from Mira’s bag.', 'Crossing the courtyard, Mira heard the bell ring twice.'], 3,
          '',
          'A participial phrase at the start of a sentence must modify the grammatical subject immediately following the comma.',
          'Only **(D)** places **Mira** (the person crossing the courtyard) right after the comma. Correct option: **(D)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Clocks & Palindromes', M1, N1,
          'A digital clock displays the time as four digits in the 24-hour format HH:MM. How many minutes elapse from 12:21 until the **next** time whose four digits read the same forwards and backwards?',
          ['60', '69', '70', '71'], 2,
          '$$13:31 - 12:21 = 1\\ \\mathrm{h}\\ 10\\ \\mathrm{min} = 70\\ \\mathrm{min}$$',
          'Find the next palindromic 24-hour time AB:BA after 12:21.',
          'After $12:21$, the next hour is $13$, whose palindrome is $13:31$.\nElapsed time from $12:21$ to $13:31$ is $1\\ \\text{hour } 10\\ \\text{minutes} = 60 + 10 = 70\\ \\text{minutes}$. Correct option: **(C)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Mensuration & Perimeter', M1, N1,
          'Eight identical rectangular tiles, each $6\\ \\mathrm{cm}$ long and $2\\ \\mathrm{cm}$ wide, are placed end to end in a single straight row. Each tile touches the next along an entire $2\\ \\mathrm{cm}$ edge. What is the perimeter of the resulting rectangle?',
          ['$100\\ \\mathrm{cm}$', '$96\\ \\mathrm{cm}$', '$104\\ \\mathrm{cm}$', '$128\\ \\mathrm{cm}$'], 0,
          '$$L = 8 \\times 6\\ \\mathrm{cm},\\quad P = 2(L + W)$$',
          'Joining 8 tiles along their $2\\ \\mathrm{cm}$ edges gives a rectangle of length $8 \\times 6\\ \\mathrm{cm}$ and width $2\\ \\mathrm{cm}$.',
          '$$L = 8 \\times 6 = 48\\ \\mathrm{cm},\\quad W = 2\\ \\mathrm{cm}$$\n$$P = 2(48 + 2) = 2 \\times 50 = 100\\ \\mathrm{cm}$$\nCorrect option: **(A)**.'
        ),
        qItem(5, 'Analytical Aptitude', 'Logical Falsification', M1, N1,
          'A sign reads, “Every occupied locker displays a red tag.” Which observation would be sufficient to show that the sign is incorrect?',
          ['An empty locker displays a red tag.', 'An occupied locker displays a red tag.', 'An empty locker has no tag.', 'An occupied locker has no tag.'], 3,
          '$\\neg(\\forall x\\,(O(x) \\implies R(x))) \\iff \\exists x\\,(O(x) \\land \\neg R(x))$.',
          'A universal implication "Every P is Q" is falsified only by an instance of P that is not Q.',
          'Observing **an occupied locker has no tag** directly contradicts "Every occupied locker displays a red tag". Correct option: **(D)**.'
        ),
        qItem(6, 'Analytical Aptitude', 'Critical Reasoning', M2, N2,
          'A museum labels an undated photograph “taken before 1960” because a clock tower appears in it. The tower was demolished in 1960. A historian points out that the image may be a photograph of an older printed postcard. If the historian is right, which conclusion still follows?',
          ['The photograph of the postcard was taken before 1960.', 'The scene reproduced on the postcard shows the tower before its demolition.', 'The postcard was printed in 1960.', 'The photograph and the postcard were produced in the same year.'], 1,
          '',
          'Even if the photograph itself was taken after 1960, the original scene on the postcard must have existed before the tower was demolished in 1960.',
          'The tower was demolished in 1960, so any genuine visual depiction of it on the postcard must show the tower **before its demolition**. Correct option: **(B)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Discounts & Linear Equations', M2, N2,
          'A shop offers either a ₹150 reduction on the marked price or a 20% discount on the marked price. A customer may choose only one offer. At what marked price do the two offers give the same final price?',
          ['₹600', '₹700', '₹750', '₹900'], 2,
          '$$0.20M = 150$$',
          'Equate the discount amount in rupees to 20% of the marked price $M$.',
          '$$\\frac{20}{100} M = 150 \\implies M = \\frac{150 \\times 100}{20} = ₹750$$\nCorrect option: **(C)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Relative Speed on Circular Track', M2, N2,
          'A circular running track is $360\\ \\mathrm{m}$ long. Two runners start together from the same point and run in the same direction at constant speeds of $5\\ \\mathrm{m/s}$ and $3\\ \\mathrm{m/s}$. When the faster runner first overtakes the slower one, how far has the **slower** runner travelled?',
          ['$360\\ \\mathrm{m}$', '$540\\ \\mathrm{m}$', '$720\\ \\mathrm{m}$', '$900\\ \\mathrm{m}$'], 1,
          '$$t_{\\text{overtake}} = \\frac{L}{v_1 - v_2},\\quad d_2 = v_2 t_{\\text{overtake}}$$',
          'To overtake once in the same direction, the faster runner must gain one full lap ($360\\ \\mathrm{m}$) at relative speed $v_1 - v_2$.',
          '$$v_{\\text{rel}} = 5 - 3 = 2\\ \\mathrm{m/s}$$\n$$t_{\\text{overtake}} = \\frac{360}{2} = 180\\ \\mathrm{s}$$\n$$d_{\\text{slower}} = 3 \\times 180 = 540\\ \\mathrm{m}$$\nCorrect option: **(B)**.'
        ),
        qItem(9, 'Spatial Aptitude', 'Chessboard Tiling Parity', M2, N2,
          'A $3\\times3$ square board is coloured like a chessboard, with black squares at all four corners. One square is removed. Which removal makes it **impossible** to cover the remaining eight squares using four $1\\times2$ rectangular tiles without overlap?',
          ['The centre square', 'The top-left corner square', 'The bottom-right corner square', 'The middle square of the top row'], 3,
          'Each $1\\times2$ tile covers 1 black and 1 white square.',
          'A $3\\times3$ board with black corners has 5 black and 4 white squares. Tiling 8 squares with four dominoes requires 4 black and 4 white squares.',
          'Removing a white square leaves 5 black and 3 white squares, which cannot be covered by four $1\\times2$ tiles. The middle square of the top row is white. Correct option: **(D)**.'
        ),
        qItem(10, 'Quantitative Aptitude', 'Rates & Tabular Data', M2, N2,
          'A device records the total number of visitors who have entered a hall since 9:00 a.m. The counter never resets during the morning.\n\n| Time | Counter reading |\n|---|---:|\n| 9:00 a.m. | 0 |\n| 9:20 a.m. | 36 |\n| 9:50 a.m. | 84 |\n| 10:00 a.m. | 102 |\n\nDuring which listed interval was the average arrival rate lowest?',
          ['9:00–9:20 a.m.', '9:20–9:50 a.m.', '9:50–10:00 a.m.', 'The rate was the same in all three intervals.'], 1,
          '$$\\text{Rate} = \\frac{\\Delta \\text{Visitors}}{\\Delta t}$$',
          'Compute visitors per minute in each interval.',
          '- 9:00–9:20 a.m.: $\\frac{36 - 0}{20} = 1.8\\ \\text{visitors/min}$\n- 9:20–9:50 a.m.: $\\frac{84 - 36}{30} = \\frac{48}{30} = 1.6\\ \\text{visitors/min}$\n- 9:50–10:00 a.m.: $\\frac{102 - 84}{10} = 1.8\\ \\text{visitors/min}$\nLowest rate is in **9:20–9:50 a.m.**. Correct option: **(B)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-07': {
      title: 'GATE GA Mock Test 07',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary in Context', M1, N1,
          '“The curator was reluctant to *attribute* the unsigned painting to a particular artist.” In this sentence, *attribute* most nearly means ______.',
          ['lend temporarily', 'assign authorship of', 'estimate the price of', 'display publicly'], 1,
          '',
          'Meaning of "attribute X to Y" in art and scholarship.',
          'To *attribute* a work to an artist means to **assign authorship of** it to that artist. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Homophones', M1, N1,
          'Choose the pair that completes the sentence correctly. “The new curtains ______ the colour of the walls. The architect thanked us for the ______.”',
          ['compliment, complement', 'complement, complement', 'compliment, compliment', 'complement, compliment'], 3,
          '',
          'Distinguish *complement* (go well with) from *compliment* (praise).',
          'Curtains **complement** (enhance) the wall colour; one thanks someone for a **compliment** (praise). Correct option: **(D)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Rounding Rules', M1, N1,
          'A number is rounded to the nearest multiple of 10. Which of the following integers is the **smallest** that rounds to 230? A number exactly halfway between two multiples is rounded upward.',
          ['224', '225', '229', '230'], 1,
          '$$225 \\le n < 235 \\implies \\text{rounds to } 230$$',
          'Halfway between 220 and 230 is 225, which rounds upward to 230.',
          '$224$ rounds to $220$, whereas $225$ is halfway and rounds upward to $230$. Correct option: **(B)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Fractions & Geometry', M1, N1,
          'A regular hexagon is divided into six equal triangles by joining its centre to every vertex. Two triangles sharing an edge are shaded. What fraction of the hexagon remains unshaded?',
          ['$\\dfrac13$', '$\\dfrac12$', '$\\dfrac23$', '$\\dfrac56$'], 2,
          '$$\\text{Unshaded fraction} = \\frac{6 - 2}{6} = \\frac{4}{6} = \\frac{2}{3}$$',
          'Four out of six congruent triangles remain unshaded.',
          '$$\\frac{4}{6} = \\frac{2}{3}$$\nCorrect option: **(C)**.'
        ),
        qItem(5, 'Analytical Aptitude', 'Coding-Decoding', M1, N1,
          'In a code, each letter is replaced by the next letter of the English alphabet, with Z replaced by A. The resulting string is then reversed. How is **AZC** encoded?',
          ['DAB', 'BAD', 'DBA', 'CZA'], 0,
          '',
          'Apply the +1 cyclic shift to each letter, then reverse the 3-letter string.',
          '$A \\to B$, $Z \\to A$, $C \\to D$, giving **BAD**. Reversing **BAD** gives **DAB**. Correct option: **(A)**.'
        ),
        qItem(6, 'Verbal Aptitude', 'Sentence Rearrangement', M2, N2,
          'Four slips contain parts of a report.\n\nP. This second weighing gave the mass of the empty jar.\nQ. The difference between the two readings gave the mass of the grains.\nR. The technician first weighed a jar containing dry grains.\nS. She then poured out the grains and weighed the jar again.\n\nWhich order produces a coherent account?',
          ['R, P, S, Q', 'S, R, Q, P', 'R, S, P, Q', 'P, Q, R, S'], 2,
          '',
          'Follow the physical sequence: weigh full jar, empty & weigh again, identify empty mass, subtract.',
          'R introduces the first weighing; S describes the second weighing; P explains "This second weighing"; Q concludes with the difference. Order: **R, S, P, Q**. Correct option: **(C)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Linear Inequalities', M2, N2,
          'Two printing plans charge for a whole month. Plan P costs ₹120 plus ₹2 per page. Plan Q costs ₹40 plus ₹3 per page. What is the smallest whole number of pages for which Plan P is **strictly cheaper**?',
          ['79', '80', '81', '120'], 2,
          '$$120 + 2n < 40 + 3n$$',
          'Solve the strict inequality for integer $n$.',
          '$$120 + 2n < 40 + 3n \\implies 80 < n$$\nThe smallest whole number $n > 80$ is **81**. Correct option: **(C)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Probability', M2, N2,
          'A teacher has five cards numbered $1,2,3,4,5$. Two different cards are selected at random, with every pair equally likely. What is the probability that the product of their numbers is odd?',
          ['$\\dfrac15$', '$\\dfrac3{10}$', '$\\dfrac25$', '$\\dfrac35$'], 1,
          '$$P(\\text{odd product}) = \\frac{\\binom{3}{2}}{\\binom{5}{2}}$$',
          'The product of two integers is odd if and only if both integers are odd.',
          'Odd cards: $\\{1, 3, 5\\}$ (3 cards).\n$$\\text{Favourable pairs} = \\binom{3}{2} = 3,\\quad \\text{Total pairs} = \\binom{5}{2} = 10$$\n$$P = \\frac{3}{10}$$\nCorrect option: **(B)**.'
        ),
        qItem(9, 'Spatial Aptitude', 'Surface Area of Cut Solid', M2, N2,
          'A cube of side $6\\ \\mathrm{cm}$ is cut through its centre by a plane parallel to one face. The two pieces are moved apart. By how much does the **combined surface area** of the two pieces exceed the surface area of the original cube?',
          ['$18\\ \\mathrm{cm^2}$', '$36\\ \\mathrm{cm^2}$', '$54\\ \\mathrm{cm^2}$', '$72\\ \\mathrm{cm^2}$'], 3,
          '$$\\Delta A = 2 \\times s^2$$',
          'A single planar cut parallel to a face creates two new square faces, each of area $s^2$.',
          '$$\\Delta A = 2 \\times 6^2 = 2 \\times 36 = 72\\ \\mathrm{cm^2}$$\nCorrect option: **(D)**.'
        ),
        qItem(10, 'Analytical Aptitude', 'Logical Deduction', M2, N2,
          'Three sealed boxes contain, respectively, only pencils, only pens, and a mixture of pencils and pens. Their labels read **Pencils**, **Pens**, and **Mixed**, and every label is wrong. One item is taken from the box labelled **Mixed**. It is a pen. What are the contents of the box labelled **Pencils**?',
          ['Only pens', 'Only pencils', 'A mixture of pencils and pens', 'Either only pens or a mixture'], 2,
          '',
          'Since every label is wrong, the box labelled Mixed cannot be Mixed; drawing a pen means it must be Only Pens.',
          'Box labelled **Mixed** = Only Pens.\nBox labelled **Pencils** cannot be Only Pencils (wrong label) and cannot be Only Pens (already taken), so it must contain **a mixture of pencils and pens**. Correct option: **(C)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-08': {
      title: 'GATE GA Mock Test 08',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Precision with "Only"', M1, N1,
          'Which sentence states that **Leela alone** checked the final page, while leaving open whether she checked other pages?',
          ['Leela checked only the final page.', 'Only Leela checked the final page.', 'Leela checked the only final page.', 'Leela only glanced at the final page.'], 1,
          '',
          'Placing "Only" before the subject restricts who performed the action without restricting the object.',
          '**Only Leela checked the final page** means no one else checked the final page, while leaving open whether Leela checked other pages. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Idioms', M1, N1,
          '“When asked to approve the proposal immediately, the chairperson asked for time to *weigh it up*.” What did the chairperson intend to do?',
          ['Calculate the weight of the printed proposal.', 'Postpone the proposal permanently.', 'Consider its advantages and disadvantages.', 'Put it to an immediate vote.'], 2,
          '',
          'Meaning of the phrasal verb "weigh up".',
          'To *weigh something up* means to carefully **consider its advantages and disadvantages** before deciding. Correct option: **(C)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Signed Integer Arithmetic', M1, N1,
          'A lift starts on floor $2$, rises $7$ floors, descends $11$ floors and then rises $3$ floors. The floors are numbered consecutively, including floor $0$. On which floor does the lift stop?',
          ['$-1$', '$0$', '$1$', '$3$'], 2,
          '$$2 + 7 - 11 + 3 = 1$$',
          'Sum the signed displacements starting from floor 2.',
          '$$2 + 7 - 11 + 3 = 9 - 11 + 3 = -2 + 3 = 1$$\nCorrect option: **(C)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Decimals & Division', M1, N1,
          'A machine uses $0.004\\ \\mathrm{L}$ of ink per label. How many complete labels can it print using $0.30\\ \\mathrm{L}$ of ink?',
          ['12', '75', '120', '750'], 1,
          '$$N = \\frac{0.30}{0.004}$$',
          'Divide total ink by ink per label.',
          '$$N = \\frac{0.30}{0.004} = \\frac{300}{4} = 75$$\nCorrect option: **(B)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Area Ratio of Circles', M1, N1,
          'Two identical circular discs lie flat on a table and touch each other externally. Each has radius $r$. A third disc of radius $2r$ replaces them. What is the ratio of the area of the third disc to the combined area of the first two?',
          ['$1:1$', '$1:2$', '$2:1$', '$4:1$'], 2,
          '$$A_3 = \\pi(2r)^2 = 4\\pi r^2,\\quad A_{1+2} = 2\\pi r^2$$',
          'Compare $\\pi(2r)^2$ to $2\\pi r^2$.',
          '$$\\frac{A_3}{A_{1+2}} = \\frac{4\\pi r^2}{2\\pi r^2} = \\frac{2}{1} \\implies 2:1$$\nCorrect option: **(C)**.'
        ),
        qItem(6, 'Analytical Aptitude', 'Numerical Reasoning', M2, N2,
          'A publisher reports, “More copies of our dictionary were sold this year than last year, yet revenue from dictionary sales fell.” All sales were recorded in rupees, and no copies were returned. Which quantity must have decreased?',
          ['The number of customers who bought dictionaries', 'The highest price paid for a copy', 'The number of editions available', 'The average selling price per copy'], 3,
          '$$\\text{Revenue} = \\text{Copies sold} \\times \\text{Average selling price}$$',
          'If a product decreases while one positive factor increases, the other factor must decrease.',
          'Since $\\text{Copies sold}$ increased while $\\text{Revenue}$ decreased, **the average selling price per copy** must have decreased. Correct option: **(D)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Grid Paths', M2, N2,
          'A $4\\times4$ grid of streets has four east–west streets and four north–south streets, forming 16 intersections. A walker travels from the south-west corner to the north-east corner, moving only north or east along streets. How many distinct routes are possible?',
          ['12', '16', '20', '70'], 2,
          '$$\\text{Routes} = \\binom{3 + 3}{3} = \\binom{6}{3}$$',
          'From intersection $(1,1)$ to $(4,4)$, the walker takes 3 steps north and 3 steps east.',
          '$$\\binom{6}{3} = \\frac{6 \\times 5 \\times 4}{3 \\times 2 \\times 1} = 20$$\nCorrect option: **(C)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Combined Mean', M2, N2,
          'Two classes took the same test. The 20 students in Class P had a mean score of 60. The combined mean for Classes P and Q was 66. If Class Q had 30 students, what was its mean score?',
          ['68', '69', '70', '72'], 2,
          '$$\\bar{x}_{P\\cup Q} = \\frac{n_P \\bar{x}_P + n_Q \\bar{x}_Q}{n_P + n_Q}$$',
          'Equate the combined sum of scores to $(20 + 30) \\times 66$.',
          '$$\\frac{20(60) + 30\\bar{x}_Q}{50} = 66 \\implies 1200 + 30\\bar{x}_Q = 3300$$\n$$30\\bar{x}_Q = 2100 \\implies \\bar{x}_Q = 70$$\nCorrect option: **(C)**.'
        ),
        qItem(9, 'Spatial Aptitude', 'Paper Folding & Cutting', M2, N2,
          'A circular paper disc is folded exactly in half along a diameter. A straight cut is made through both layers, parallel to the fold and strictly between the fold and the curved edge. When the paper is fully unfolded, how many separate pieces are there?',
          ['2', '3', '4', '6'], 1,
          '',
          'A chord cut parallel to the fold removes one circular segment on each side of the diameter, leaving one central strip.',
          'Unfolding reveals two symmetric outer segments separated from the central band containing the fold diameter — a total of **3** separate pieces. Correct option: **(B)**.'
        ),
        qItem(10, 'Analytical Aptitude', 'Constraint Satisfaction', M2, N2,
          'A bicycle stand has six spaces in a row, numbered 1 through 6. Exactly three are occupied. No two occupied spaces are adjacent, and both end spaces are occupied. Which spaces could contain the third bicycle?',
          ['2 or 5 only', '3 only', '4 only', '3 or 4 only'], 3,
          '',
          'Occupied spaces 1 and 6 forbid adjacent spaces 2 and 5.',
          'Spaces 1 and 6 are occupied, so 2 and 5 must be empty. The third bicycle can be in **3 or 4 only**. Correct option: **(D)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-09': {
      title: 'GATE GA Mock Test 09',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Conditionals', M1, N1,
          '“Had the parcel arrived on Friday, we would have displayed its contents on Saturday.” Which statement is implied by this sentence?',
          ['The parcel arrived on Friday.', 'The parcel did not arrive on Friday.', 'The parcel arrived empty on Saturday.', 'The contents were displayed on Friday.'], 1,
          '',
          'Third conditional ("Had X happened, Y would have happened") expresses an unreal past condition.',
          'The counterfactual conditional implies **the parcel did not arrive on Friday**. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Analogy', M1, N1,
          'A **preface** stands in relation to a **book** as an **overture** stands in relation to ______. Choose the pair with the closest relationship.',
          ['an orchestra member', 'a musical instrument', 'an opera', 'an audience ticket'], 2,
          '',
          'Introductory section-to-whole work analogy.',
          'A preface introduces a book; an overture is the orchestral introduction to **an opera**. Correct option: **(C)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Clocks & Time Loss', M1, N1,
          'A clock loses exactly 4 minutes in every 24 hours of actual time. It is set correctly at noon on Monday. What will it display at actual noon on Thursday?',
          ['11:44 a.m.', '11:48 a.m.', '11:52 a.m.', '12:12 p.m.'], 1,
          '$$\\text{Total loss} = 3\\ \\text{days} \\times 4\\ \\text{min/day} = 12\\ \\text{min}$$',
          'Count the elapsed 24-hour periods from Monday noon to Thursday noon.',
          'From Monday 12:00 p.m. to Thursday 12:00 p.m. is $3 \\times 24 = 72\\ \\text{hours} = 3\\ \\text{days}$.\nThe clock loses $3 \\times 4 = 12\\ \\text{minutes}$, so it displays $12:00 - 12\\ \\text{min} = \\text{11:48 a.m.}$ Correct option: **(B)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Exponents Comparison', M1, N1,
          'Which of the following quantities is greatest?',
          ['$2^{10}$', '$10^3$', '$3^6$', '$5^4$'], 0,
          '',
          'Evaluate each power directly.',
          '$2^{10} = 1024$, $10^3 = 1000$, $3^6 = 729$, $5^4 = 625$.\nClearly $2^{10} = 1024$ is the greatest. Correct option: **(A)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Triangle Inequality', M1, N1,
          'A triangle has side lengths $5\\ \\mathrm{cm}$, $7\\ \\mathrm{cm}$ and $x\\ \\mathrm{cm}$, where $x$ is an integer. What is the largest possible value of $x$ for a triangle of positive area?',
          ['10', '11', '12', '13'], 1,
          '$$x < 5 + 7 = 12$$',
          'For positive area, the strict triangle inequality requires each side to be strictly less than the sum of the other two.',
          '$x < 5 + 7 = 12$. The largest integer strictly less than $12$ is **11**. Correct option: **(B)**.'
        ),
        qItem(6, 'Analytical Aptitude', 'Rule Application', M2, N2,
          'A translation contest announced the following rule. “An entry qualifies if at least two judges recommend it, unless it was submitted after the deadline. Every late entry is excluded.” Entry P received three recommendations and was excluded. The stated rule was the only qualification rule. Which conclusion follows?',
          ['P received a recommendation from every judge.', 'At least one judge withdrew a recommendation.', 'P was submitted after the deadline.', 'Exactly three judges served on the panel.'], 2,
          '',
          'Since P met the recommendation requirement ($\ge 2$) yet was excluded, the "unless" exception must apply.',
          'P had $3 \\ge 2$ recommendations, so it would have qualified unless submitted after the deadline. Therefore, **P was submitted after the deadline**. Correct option: **(C)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Set Theory (Venn Diagram)', M2, N2,
          'A survey of 80 students found that 46 read a science magazine, 38 read a history magazine, and 12 read neither. How many read **both** magazines?',
          ['4', '12', '16', '24'], 2,
          '$$|S \\cup H| = |S| + |H| - |S \\cap H|$$',
          'Subtract students who read neither from 80 to find $|S \\cup H|$.',
          '$$|S \\cup H| = 80 - 12 = 68$$\n$$|S \\cap H| = 46 + 38 - 68 = 84 - 68 = 16$$\nCorrect option: **(C)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Volume & Unit Conversion', M2, N2,
          'A rectangular aquarium has an internal base measuring $50\\ \\mathrm{cm}\\times40\\ \\mathrm{cm}$. A solid block is placed inside and becomes completely submerged. The water level rises from $18.0\\ \\mathrm{cm}$ to $19.5\\ \\mathrm{cm}$, with no water lost. What is the volume of the block?',
          ['$0.30\\ \\mathrm{L}$', '$1.50\\ \\mathrm{L}$', '$3.00\\ \\mathrm{L}$', '$30.0\\ \\mathrm{L}$'], 2,
          '$$V_{\\text{block}} = L \\times W \\times \\Delta h,\\quad 1\\ \\mathrm{L} = 1000\\ \\mathrm{cm^3}$$',
          'The submerged block displaces a volume equal to base area times water-level rise.',
          '$$\\Delta h = 19.5 - 18.0 = 1.5\\ \\mathrm{cm}$$\n$$V_{\\text{block}} = 50 \\times 40 \\times 1.5 = 3000\\ \\mathrm{cm^3} = \\frac{3000}{1000}\\ \\mathrm{L} = 3.00\\ \\mathrm{L}$$\nCorrect option: **(C)**.'
        ),
        qItem(9, 'Quantitative Aptitude', 'Permutations', M2, N2,
          'A library has one copy each of four different books P, Q, R and S. All four are arranged in a row on a shelf. In how many arrangements are P and Q **separated by at least one other book**?',
          ['6', '8', '12', '18'], 2,
          '$$\\text{Separated} = 4! - 2! \\times 3!$$',
          'Subtract arrangements where P and Q are adjacent from total arrangements.',
          'Total arrangements $= 4! = 24$.\nArrangements with P and Q adjacent (treating PQ as one block) $= 2! \\times 3! = 2 \\times 6 = 12$.\nSeparated arrangements $= 24 - 12 = 12$. Correct option: **(C)**.'
        ),
        qItem(10, 'Spatial Aptitude', 'Geometry & Folding', M2, N2,
          'A square sheet has corners P, Q, R and S in clockwise order. Its side is $8\\ \\mathrm{cm}$. Corner P is folded exactly onto the opposite corner R. What is the length of the crease across the sheet?',
          ['$4\\sqrt2\\ \\mathrm{cm}$', '$8\\ \\mathrm{cm}$', '$8\\sqrt2\\ \\mathrm{cm}$', '$16\\ \\mathrm{cm}$'], 2,
          '$$d = s\\sqrt{2}$$',
          'Folding opposite corner P onto R creates a crease along the perpendicular bisector of PR, which is the other diagonal QS.',
          'The crease is the diagonal QS of a square of side $8\\ \\mathrm{cm}$:\n$$\\text{Length} = 8\\sqrt{2}\\ \\mathrm{cm}$$\nCorrect option: **(C)**.'
        )
      ]
    },

    'gate-ga-mock-2027__mock-10': {
      title: 'GATE GA Mock Test 10',
      durationMinutes: 25,
      maxMarks: 15,
      positiveMarks: 1,
      negativeMarks: 0.3333,
      status: 'published',
      publishedAt: '2026-12-01',
      sections: [
        { name: '1-Mark Questions (Q1–Q5)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: '2-Mark Questions (Q6–Q10)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          'The editor wrote, “The revised paragraph is *concise*.” Which change to the original paragraph would best justify this remark?',
          ['Replacing short words with technical terms', 'Removing repeated phrases while preserving the meaning', 'Adding examples after every sentence', 'Printing the same words in a smaller font'], 1,
          '',
          'Meaning of "concise".',
          '*Concise* means giving a lot of information clearly and in a few words — i.e., **removing repeated phrases while preserving the meaning**. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Reported Speech', M1, N1,
          'Choose the sentence that correctly reports Rani’s instruction, “Please keep the window closed until the paint dries.”',
          ['Rani requested that the window remain closed until the paint dried.', 'Rani asked whether the paint had dried before the window closed.', 'Rani reported that the closed window had dried the paint.', 'Rani promised to open the window before the paint dried.'], 0,
          '',
          'Indirect speech for a polite imperative ("Please ...").',
          '"Please keep..." becomes **Rani requested that the window remain closed until the paint dried**. Correct option: **(A)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Consecutive Integers', M1, N1,
          'Seven consecutive integers have a sum of 84. What is the smallest of the seven integers?',
          ['8', '9', '10', '12'], 1,
          '$$\\text{Middle term} = \\frac{84}{7} = 12,\\quad \\text{Smallest} = 12 - 3$$',
          'For an odd number of consecutive integers, the average equals the middle integer.',
          'The 4th (middle) integer is $\\frac{84}{7} = 12$.\nThe seven integers are $9, 10, 11, 12, 13, 14, 15$, so the smallest is **9**. Correct option: **(B)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Clock Angles', M1, N1,
          'An ordinary 12-hour analogue clock shows exactly 4:30. What is the smaller angle between its hour hand and its minute hand?',
          ['$30^\\circ$', '$45^\\circ$', '$60^\\circ$', '$75^\\circ$'], 1,
          '$$\\theta = |30H - 5.5M|$$',
          'At 4:30, the minute hand is at $180^\\circ$ and the hour hand is halfway between 4 and 5 ($135^\\circ$).',
          '$$\\theta = |30(4) - 5.5(30)| = |120 - 165| = 45^\\circ$$\nCorrect option: **(B)**.'
        ),
        qItem(5, 'Spatial Aptitude', '3D Distance', M1, N1,
          'In a three-dimensional plot, the coordinates $(x,y,z)$ give distances in metres along three mutually perpendicular axes. Which point lies exactly $5\\ \\mathrm{m}$ from the origin?',
          ['$(1,2,3)$', '$(2,2,4)$', '$(0,3,4)$', '$(1,3,4)$'], 2,
          '$$d = \\sqrt{x^2 + y^2 + z^2}$$',
          'Check $x^2 + y^2 + z^2 = 5^2 = 25$.',
          'For $(0, 3, 4)$: $\\sqrt{0^2 + 3^2 + 4^2} = \\sqrt{0 + 9 + 16} = \\sqrt{25} = 5\\ \\mathrm{m}$. Correct option: **(C)**.'
        ),
        qItem(6, 'Analytical Aptitude', 'Necessary Assumptions', M2, N2,
          'A village kept a written register of wells that went dry each summer. In one year, no well was entered in the register. A researcher concludes that every well in the village supplied water throughout that summer. Which assumption is necessary for the conclusion?',
          ['The village had more wells that year than in the previous year.', 'Every well that went dry that summer would have been entered in the register.', 'All the wells were equally deep.', 'Water consumption was the same in every household.'], 1,
          '',
          'Absence of entries implies absence of dry wells only if the register is complete.',
          'The conclusion requires assuming that **every well that went dry that summer would have been entered in the register**. Correct option: **(B)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Average Speed', M2, N2,
          'A delivery van travels $60\\ \\mathrm{km}$ from P to Q at $30\\ \\mathrm{km/h}$. It returns along the same road at $60\\ \\mathrm{km/h}$. Including a 30-minute stop at Q, what is its average speed over the entire trip?',
          ['$\\dfrac{240}{7}\\ \\mathrm{km/h}$', '$40\\ \\mathrm{km/h}$', '$45\\ \\mathrm{km/h}$', '$\\dfrac{360}{7}\\ \\mathrm{km/h}$'], 0,
          '$$v_{\\text{avg}} = \\frac{\\text{Total distance}}{\\text{Total time}}$$',
          'Include the 30-minute ($0.5\\ \\mathrm{h}$) stop in the total elapsed time.',
          'Total distance $= 60 + 60 = 120\\ \\mathrm{km}$.\nTotal time $= \\frac{60}{30} + 0.5 + \\frac{60}{60} = 2 + 0.5 + 1 = 3.5 = \\frac{7}{2}\\ \\mathrm{h}$.\n$$v_{\\text{avg}} = \\frac{120}{7/2} = \\frac{240}{7}\\ \\mathrm{km/h}$$\nCorrect option: **(A)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Bar Graph Baseline & Ratios', M2, N2,
          'A bar graph shows the number of tickets sold on three days. Its vertical axis starts at 40 tickets. Measured from that baseline, the bar heights for Monday, Tuesday and Wednesday are in the ratio $1:2:3$. If 70 tickets were sold on Wednesday, how many were sold over the three days together?',
          ['140', '160', '180', '210'], 2,
          '$$\\text{Tickets} = 40 + h,\\quad h_{\\text{Mon}} : h_{\\text{Tue}} : h_{\\text{Wed}} = 1 : 2 : 3$$',
          'Subtract the baseline 40 from Wednesday’s 70 tickets to find the unit height.',
          'Wednesday bar height $= 70 - 40 = 30$.\nSince $3\\text{ parts} = 30$, $1\\text{ part} = 10$.\n- Monday $= 40 + 10 = 50$\n- Tuesday $= 40 + 20 = 60$\n- Wednesday $= 40 + 30 = 70$\nTotal $= 50 + 60 + 70 = 180$. Correct option: **(C)**.'
        ),
        qItem(9, 'Quantitative Aptitude', 'Probability', M2, N2,
          'A bag contains four tokens marked $1,1,2,3$. Two tokens are drawn at random without replacement. A player earns as many points as the **larger** of the two numbers drawn. What is the probability that the player earns exactly 2 points?',
          ['$\\dfrac16$', '$\\dfrac13$', '$\\dfrac12$', '$\\dfrac23$'], 1,
          '$$P(\\max = 2) = \\frac{\\text{Favourable pairs}}{\\binom{4}{2}}$$',
          'To have maximum 2, one token must be 2 and the other must be $\le 2$ (so 1).',
          'Total pairs $= \\binom{4}{2} = 6$.\nFavourable pairs (one `2` paired with either of the two `1`s) $= 2$.\n$$P = \\frac{2}{6} = \\frac{1}{3}$$\nCorrect option: **(B)**.'
        ),
        qItem(10, 'Spatial Aptitude', 'Polyomino Tiling', M2, N2,
          'Four identical unit squares are joined edge to edge to form a larger $2\\times2$ square. The top-right unit square is removed. Copies of the remaining L-shaped piece may be rotated. What is the **smallest number of copies** that can be assembled, without gaps or overlaps, into a rectangle whose two side lengths are both greater than one unit?',
          ['1', '2', '3', '4'], 1,
          '$$\\text{Area of } 2\\text{ L-trominoes} = 2 \\times 3 = 6 = 2 \\times 3\\ \\text{rectangle}$$',
          'Two L-shaped trominoes interlock when one is rotated by $180^\\circ$ to form a $2\\times3$ rectangle.',
          'One L-piece is not a rectangle. Rotating a second copy by $180^\\circ$ and interlocking them forms a $2\\times3$ rectangle (both side lengths $> 1$). Thus, **2** copies suffice. Correct option: **(B)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 11
    // =========================================================================
    'gate-ga-mock-2027__mock-11': {
      testNo: 11,
      title: 'GATE GA Mock Test 11',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          '“The committee accepted the estimate *provisionally*, pending a site inspection.” Which word best replaces *provisionally*?',
          ['Unanimously', 'Tentatively', 'Reluctantly', 'Permanently'], 1,
          '',
          '“Provisionally” means subject to further confirmation or conditions (i.e., temporarily or tentatively).',
          'Since the acceptance is pending a site inspection, it is temporary/conditional, which matches **Tentatively**. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Sentence Clarity', M1, N1,
          'Which sentence makes clear that the deadline applies to submitting the form?',
          [
            'On Friday, the clerk said the form was available.',
            'The clerk who received the form arrived on Friday.',
            'The form that arrived was printed on Friday.',
            'The clerk said the form must be submitted by Friday.'
          ], 3,
          '',
          'A deadline for submission requires an explicit modal/verb phrase linking the submission action to the due date.',
          'Only **(D)** states “the form must be submitted by Friday,” clearly making Friday the submission deadline. Correct option: **(D)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Number Counting', M1, N1,
          'A notebook has pages numbered consecutively from 1 to 25. How many times does the digit 2 appear in the page numbers?',
          ['9', '8', '7', '10'], 0,
          '$$\\text{Units digit } 2:\\{2,12,22\\}\\ (3)\\quad \\text{Tens digit } 2:\\{20,21,22,23,24,25\\}\\ (6)$$',
          'Count occurrences of the digit 2 in the units place and tens place separately, noting that 22 has two 2s.',
          'Units place: $2, 12, 22$ ($3$ times). Tens place: $20, 21, 22, 23, 24, 25$ ($6$ times). Total $= 3 + 6 = 9$ times. Correct option: **(A)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Ratios & Proportions', M1, N1,
          'Two positive quantities are in the ratio $4:7$. Their difference is $18$. What is the smaller quantity?',
          ['18', '21', '24', '28'], 2,
          '$$7k - 4k = 18 \\implies 3k = 18 \\implies k = 6$$',
          'Express the quantities as $4k$ and $7k$, use their difference to find $k$, and compute $4k$.',
          '$7k - 4k = 3k = 18 \\implies k = 6$. Smaller quantity $= 4k = 4 \\times 6 = 24$. Correct option: **(C)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Directions & Turns', M1, N1,
          'A person faces west, turns left through $90^\\circ$, and then turns right through $180^\\circ$. Which direction is the person facing?',
          ['South', 'North', 'East', 'West'], 1,
          '$$\\text{West} \\xrightarrow{90^\\circ\\text{ left}} \\text{South} \\xrightarrow{180^\\circ\\text{ right}} \\text{North}$$',
          'Turning left from West faces South; turning $180^\\circ$ from South reverses direction to North.',
          'Starting West: $90^\\circ$ left $\\to$ South. Then $180^\\circ$ right (opposite of South) $\\to$ **North**. Correct option: **(B)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Linear Equations', M2, N2,
          'A theatre sold all $120$ tickets for a show. Each adult ticket cost ₹150 and each child ticket cost ₹90. Total ticket revenue was ₹15,600. How many child tickets were sold?',
          ['30', '50', '60', '40'], 3,
          '$$a + c = 120,\\quad 150a + 90c = 15600$$',
          'Set up a system of two linear equations in the number of adult ($a$) and child ($c$) tickets.',
          'Substitute $a = 120 - c$: $150(120 - c) + 90c = 15600 \\implies 18000 - 60c = 15600 \\implies 60c = 2400 \\implies c = 40$. Correct option: **(D)**.'
        ),
        qItem(7, 'Analytical Aptitude', 'Conditional Logic', M2, N2,
          'A notice says, “Applicants who submit a portfolio may omit the written sample.” Which applicant definitely acted within the permission granted by this sentence?',
          [
            'An applicant who omitted both items',
            'An applicant who submitted a portfolio and omitted the written sample',
            'An applicant who submitted neither item but promised a portfolio later',
            'An applicant who submitted a written sample and claimed exemption from every other requirement'
          ], 1,
          '',
          'The permission “may omit the written sample” is granted specifically to those who submit a portfolio.',
          'Only **(B)** satisfies the condition (submitted a portfolio) and exercises the granted permission (omitted the written sample). Correct option: **(B)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'LCM & Time', M2, N2,
          'A school bell rings every $18$ minutes and a workshop bell rings every $24$ minutes. They ring together at 9:12 a.m. At what time will they next ring together?',
          ['9:54 a.m.', '10:12 a.m.', '10:24 a.m.', '10:36 a.m.'], 2,
          '$$\\operatorname{LCM}(18, 24) = 72\\text{ minutes} = 1\\text{ hour } 12\\text{ minutes}$$',
          'Two periodic events coincide again after the Least Common Multiple (LCM) of their periods.',
          '$\\operatorname{LCM}(18, 24) = 72$ min $= 1$ h $12$ min. Adding $1$ h $12$ min to 9:12 a.m. gives **10:24 a.m.** Correct option: **(C)**.'
        ),
        qItem(9, 'Spatial Aptitude', 'Symmetry & Folding', M2, N2,
          'A narrow strip of paper is marked at $0, 2, 5, 8$ and $10\\ \\mathrm{cm}$ from its left end. It is folded once so that the $2\\ \\mathrm{cm}$ mark falls exactly on the $8\\ \\mathrm{cm}$ mark. Which mark lies on the fold?',
          ['5 cm', '2 cm', '8 cm', '10 cm'], 0,
          '$$\\text{Fold position} = \\frac{2 + 8}{2} = 5\\ \\mathrm{cm}$$',
          'A fold that maps point $a$ onto point $b$ lies at their midpoint $\\frac{a+b}{2}$.',
          'The midpoint of $2\\ \\mathrm{cm}$ and $8\\ \\mathrm{cm}$ is $\\frac{2+8}{2} = 5\\ \\mathrm{cm}$, which is one of the marks. Correct option: **(A)**.'
        ),
        qItem(10, 'Analytical Aptitude', 'Ordering & Inequalities', M2, N2,
          'Four sealed envelopes contain four different amounts of money. P contains more than Q. R contains less than S. Q contains more than S. Which envelope contains the **second-smallest** amount?',
          ['P', 'Q', 'R', 'S'], 3,
          '$$P > Q > S > R$$',
          'Chain the inequalities together to establish the complete strict ordering.',
          'From $P > Q$, $Q > S$, and $S > R$, the order from largest to smallest is $P > Q > S > R$. The second-smallest is **S**. Correct option: **(D)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 12
    // =========================================================================
    'gate-ga-mock-2027__mock-12': {
      testNo: 12,
      title: 'GATE GA Mock Test 12',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          '“The witness gave a *minute* description of the carving.” In this sentence, *minute* means ______.',
          ['lasting sixty seconds', 'unusually small in size', 'carefully detailed', 'spoken quietly'], 2,
          '',
          'As an adjective before “description,” *minute* (pronounced my-NYOOT) means extremely detailed or thorough.',
          'Here *minute* modifies “description,” meaning **carefully detailed**. Correct option: **(C)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Grammar & Usage', M1, N1,
          'Select the correct pair. “There are ______ chairs in this room, but there is also ______ space between them.”',
          ['fewer, less', 'less, fewer', 'fewer, fewer', 'less, less'], 0,
          '',
          'Use *fewer* with countable plural nouns (chairs) and *less* with uncountable nouns (space).',
          '“Chairs” is countable ($\\to$ *fewer*) and “space” is uncountable ($\\to$ *less*). Correct option: **(A)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Exponents', M1, N1,
          'A positive number $x$ satisfies $10^{-2}x = 10^3$. What is $x$?',
          ['$10^{-5}$', '$10^{-1}$', '$10^1$', '$10^5$'], 3,
          '$$x = \\frac{10^3}{10^{-2}} = 10^{3 - (-2)} = 10^5$$',
          'Divide both sides by $10^{-2}$ using the exponent law $a^m / a^n = a^{m-n}$.',
          '$x = 10^3 \\times 10^2 = 10^5$. Correct option: **(D)**.'
        ),
        qItem(4, 'Analytical Aptitude', 'Letter Rearrangement', M1, N1,
          'In the word **PLANET**, the first and last letters are exchanged. The second and fifth letters are then exchanged. Which letter is now third from the left?',
          ['N', 'A', 'E', 'L'], 1,
          '$$\\text{PLANET} \\to \\text{TLANEP} \\to \\text{TEANLP}$$',
          'Track the positions of letters step by step; the third letter is unaffected by swapping $(1,6)$ and $(2,5)$.',
          'After swapping 1st & 6th: T L A N E P. After swapping 2nd & 5th: T E A N L P. The 3rd letter from the left is **A**. Correct option: **(B)**.'
        ),
        qItem(5, 'Analytical Aptitude', 'Logical Negation', M1, N1,
          'Which single observation disproves the claim “Whenever the east gate opens, the west gate is closed”?',
          [
            'Both gates are closed.',
            'The west gate opens while the east gate is closed.',
            'The east gate opens while the west gate is already open.',
            'The east gate opens while the west gate is closed.'
          ], 2,
          '',
          'An implication $P \\implies Q$ is disproved only when $P$ is true and $Q$ is false.',
          'Here $P =$ “east gate opens” and $Q =$ “west gate is closed.” The counterexample is $P$ true and $Q$ false: **The east gate opens while the west gate is already open.** Correct option: **(C)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Probability', M2, N2,
          'A message passes through two independent channels in sequence. The first transmits it correctly with probability $0.9$, and the second with probability $0.8$. It is counted as successful only if both transmissions are correct. What is the probability of an unsuccessful message?',
          ['$0.02$', '$0.28$', '$0.30$', '$0.72$'], 1,
          '$$P(\\text{unsuccessful}) = 1 - P(\\text{both correct}) = 1 - (0.9 \\times 0.8) = 1 - 0.72 = 0.28$$',
          'For independent events in series, multiply their success probabilities and subtract from $1$ for failure.',
          '$P(\\text{success}) = 0.9 \\times 0.8 = 0.72$. Therefore, $P(\\text{unsuccessful}) = 1 - 0.72 = 0.28$. Correct option: **(B)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Ratios & Mass', M2, N2,
          'An empty vessel weighs $300\\ \\mathrm{g}$. Filled completely with oil, it weighs $1100\\ \\mathrm{g}$. Filled completely with water, it weighs $1300\\ \\mathrm{g}$. What is the ratio of the mass of the oil to that of the water for equal volumes?',
          ['$11:13$', '$3:4$', '$5:4$', '$4:5$'], 3,
          '$$m_{\\text{oil}} = 1100 - 300 = 800\\ \\mathrm{g},\\quad m_{\\text{water}} = 1300 - 300 = 1000\\ \\mathrm{g}$$',
          'Subtract the empty vessel’s mass from each total mass before taking the ratio.',
          'Ratio $= 800 : 1000 = 4 : 5$. Correct option: **(D)**.'
        ),
        qItem(8, 'Analytical Aptitude', 'Coding & Error Analysis', M2, N2,
          'A printer knows that exactly one character in the four-character code **M7R4** was entered incorrectly. The error was either a letter replaced by another letter or a digit replaced by another digit. Which could be the intended code?',
          ['M7R9', 'M7B9', 'MTR4', 'M7R4'], 0,
          '',
          'The intended code must differ from M7R4 in **exactly one** position, and that position must preserve its type (letter $\\leftrightarrow$ letter, digit $\\leftrightarrow$ digit).',
          'Check options against **M7R4**: (A) **M7R9** differs only at position 4 (digit $4 \\to 9$), valid. (B) differs at two positions. (C) replaces digit 7 with letter T. (D) has 0 differences. Correct option: **(A)**.'
        ),
        qItem(9, 'Spatial Aptitude', 'Path & Orientation', M2, N2,
          'A square room has a door at the midpoint of its south wall. A person enters facing north, walks straight to the centre, turns right and reaches a wall. Keeping the room on the left, the person then follows the boundary to the first corner. Which corner is reached?',
          ['South-east', 'North-west', 'North-east', 'South-west'], 2,
          '',
          'Trace the path in $(x,y)$ coordinates or compass directions: North to centre, right $\\to$ East wall, then move with room on left $\\to$ North.',
          'Facing North at the centre, turning right faces East, so the person reaches the midpoint of the **east wall**. Keeping the room on the left means walking **North** along the east wall, reaching the **North-east** corner. Correct option: **(C)**.'
        ),
        qItem(10, 'Quantitative Aptitude', 'Set Theory (Venn Diagrams)', M2, N2,
          'An editor received $45$ articles. Of these, $27$ needed language corrections, $21$ needed reference corrections, and $9$ needed neither. How many needed **exactly one** of the two kinds of correction?',
          ['12', '24', '30', '36'], 1,
          '$$|L \\cup R| = 45 - 9 = 36,\\quad |L \\cap R| = 27 + 21 - 36 = 12$$',
          'Find the number needing at least one correction, then use inclusion-exclusion to find those needing both.',
          '$|L \\cup R| = 45 - 9 = 36$. Both $= 27 + 21 - 36 = 12$. Exactly one $= 36 - 12 = 24$. Correct option: **(B)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 13
    // =========================================================================
    'gate-ga-mock-2027__mock-13': {
      testNo: 13,
      title: 'GATE GA Mock Test 13',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Prepositions & Meaning', M1, N1,
          '“The permit is valid *through* 30 June.” Under the ordinary inclusive meaning of *through*, what is the last date on which the permit is valid?',
          ['29 June', '1 July', '2 July', '30 June'], 3,
          '',
          '“Valid through [date]” inclusively covers up to and including that date.',
          'Under the inclusive meaning of *through*, 30 June is the final valid date. Correct option: **(D)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Word Analogy', M1, N1,
          'A *rehearsal* prepares a performer for a *performance*. Which pair has the closest relationship?',
          ['Audience and ticket', 'Practice run and race', 'Finish line and medal', 'Applause and curtain'], 1,
          '',
          'Identify the pair where the first item is a preparatory trial for the second.',
          'Just as a rehearsal prepares for a performance, a **practice run** prepares for a **race**. Correct option: **(B)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Modular Arithmetic', M1, N1,
          'A positive integer leaves remainder $4$ when divided by $7$. What remainder does twice that integer leave when divided by $7$?',
          ['1', '2', '4', '6'], 0,
          '$$n \\equiv 4 \\pmod{7} \\implies 2n \\equiv 8 \\equiv 1 \\pmod{7}$$',
          'Write $n = 7k + 4$, double it, and divide by $7$.',
          '$2n = 14k + 8 = 7(2k + 1) + 1$, so the remainder is **1**. Correct option: **(A)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Approximation', M1, N1,
          'A parcel weighs $1.98\\ \\mathrm{kg}$. Which estimate is closest to the combined weight of $49$ such parcels?',
          ['$80\\ \\mathrm{kg}$', '$90\\ \\mathrm{kg}$', '$100\\ \\mathrm{kg}$', '$110\\ \\mathrm{kg}$'], 2,
          '$$1.98 \\times 49 \\approx 2 \\times 50 = 100\\ \\mathrm{kg}$$',
          'Round $1.98$ to $2$ and $49$ to $50$ for a quick, accurate estimate.',
          '$1.98 \\times 49 = 97.02\\ \\mathrm{kg}$, which is closest to **$100\\ \\mathrm{kg}$**. Correct option: **(C)**.'
        ),
        qItem(5, 'Spatial Aptitude', '2D Transformations', M1, N1,
          'A triangular card has its corners marked P, Q and R in clockwise order. Which operation reverses the clockwise order when the card is viewed again from above?',
          [
            'Sliding it to the right',
            'Turning it over and viewing the labels through the transparent card',
            'Rotating it $90^\\circ$ in its own plane',
            'Rotating it $180^\\circ$ in its own plane'
          ], 1,
          '',
          'Translations and in-plane rotations preserve orientation; only a reflection (flipping the card over) reverses clockwise order.',
          'Turning the card over reverses its orientation from clockwise to anticlockwise. Correct option: **(B)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Averages', M2, N2,
          'A student averages $64$ marks on four equally weighted tests. The lowest score, $46$, is replaced by a retest score. The new average becomes $70$. What is the retest score?',
          ['64', '68', '76', '70'], 3,
          '$$\\text{New sum} = 4 \\times 70 = 280,\\quad \\text{Old sum} = 4 \\times 64 = 256$$',
          'Compute the increase in total marks and add it to the replaced score.',
          'Increase in total $= 280 - 256 = 24$. Retest score $= 46 + 24 = 70$. Correct option: **(D)**.'
        ),
        qItem(7, 'Analytical Aptitude', 'Counting & Restrictions', M2, N2,
          'A commuter can take one of three buses from home to a junction and one of four buses from the junction to work. One particular first bus arrives too late to connect with two of the four onward buses. All other connections work. How many different usable bus pairs are there?',
          ['10', '8', '9', '12'], 0,
          '$$\\text{Usable pairs} = (3 \\times 4) - 2 = 12 - 2 = 10$$',
          'Subtract the unusable combinations from the total number of pairs.',
          'Total pairs $= 3 \\times 4 = 12$. Two pairs fail, leaving $12 - 2 = 10$ usable pairs. Correct option: **(A)**.'
        ),
        qItem(8, 'Analytical Aptitude', 'Syllogisms', M2, N2,
          'A report says, “Every manuscript in the blue folder has been reviewed. Some reviewed manuscripts have been rejected.” Which conclusion follows with certainty?',
          [
            'Some manuscripts in the blue folder have been rejected.',
            'All rejected manuscripts are in the blue folder.',
            'Every unreviewed manuscript is outside the blue folder.',
            'At least one manuscript in the blue folder has been accepted.'
          ], 2,
          '',
          'The contrapositive of “All $A$ are $B$” is “All non-$B$ are non-$A$.”',
          'From “Every manuscript in the blue folder has been reviewed,” its contrapositive is: **Every unreviewed manuscript is outside the blue folder.** Correct option: **(C)**.'
        ),
        qItem(9, 'Quantitative Aptitude', 'HCF & Geometry', M2, N2,
          'A rectangular sheet measuring $24\\ \\mathrm{cm}\\times18\\ \\mathrm{cm}$ is cut completely into identical squares of the largest possible side length, with no waste. How many squares result?',
          ['6', '12', '18', '24'], 1,
          '$$\\operatorname{HCF}(24, 18) = 6\\ \\mathrm{cm} \\implies \\text{Squares} = \\frac{24}{6} \\times \\frac{18}{6} = 4 \\times 3 = 12$$',
          'The largest square side length is $\\operatorname{HCF}(24, 18)$.',
          'Side $= \\operatorname{HCF}(24,18) = 6\\ \\mathrm{cm}$. Number of squares $= (24/6)\\times(18/6) = 4\\times3 = 12$. Correct option: **(B)**.'
        ),
        qItem(10, 'Analytical Aptitude', 'Linear Ordering', M2, N2,
          'A queue contains $18$ people. Asha is seventh from the front. Ravi stands behind Asha, with exactly four people between them. What is Ravi’s position from the back?',
          ['Fifth', 'Sixth', 'Eighth', 'Seventh'], 3,
          '$$\\text{Ravi from front} = 7 + 4 + 1 = 12,\\quad \\text{From back} = 18 - 12 + 1 = 7$$',
          'Find Ravi’s position from the front first, then convert to position from the back using $N - p + 1$.',
          'Ravi is $7 + 4 + 1 = 12$th from the front. From the back: $18 - 12 + 1 = 7$th (**Seventh**). Correct option: **(D)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 14
    // =========================================================================
    'gate-ga-mock-2027__mock-14': {
      testNo: 14,
      title: 'GATE GA Mock Test 14',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary in Context', M1, N1,
          '“The speaker qualified her claim by adding the words *under ideal conditions*.” What did the speaker do?',
          [
            'Limited the circumstances in which the claim applies',
            'Proved that the claim always holds',
            'Withdrew the claim completely',
            'Identified the person who first made the claim'
          ], 0,
          '',
          'To *qualify* a claim means to restrict or add conditions to it.',
          'Adding “under ideal conditions” restricts the scope of the claim, i.e., **limited the circumstances in which the claim applies**. Correct option: **(A)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Parts of Speech', M1, N1,
          'Choose the correct word. “The revised bus service will ______ residents who travel before sunrise.”',
          ['beneficial', 'beneficiary', 'benefit', 'beneficially'], 2,
          '',
          'After the modal auxiliary “will,” a base-form transitive verb is required.',
          'Only **benefit** is a verb that fits “will ______ residents.” Correct option: **(C)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Algebraic Word Problem', M1, N1,
          'The sum of two numbers is $54$. One is twice the other. What is their difference?',
          ['27', '18', '12', '9'], 1,
          '$$x + 2x = 54 \\implies 3x = 54 \\implies x = 18,\\quad 2x - x = x = 18$$',
          'Let the numbers be $x$ and $2x$; their difference is $2x - x = x$.',
          '$3x = 54 \\implies x = 18$. Difference $= 36 - 18 = 18$. Correct option: **(B)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Divisibility', M1, N1,
          'How many positive integers strictly between $20$ and $50$ are divisible by both $3$ and $4$?',
          ['1', '2', '4', '3'], 3,
          '$$\\operatorname{LCM}(3, 4) = 12 \\implies \\text{Multiples in }(20, 50):\\ 24, 36, 48$$',
          'Numbers divisible by both $3$ and $4$ are multiples of $\\operatorname{LCM}(3,4)=12$.',
          'Multiples of $12$ strictly between $20$ and $50$ are $24, 36, 48$ — that is **3** integers. Correct option: **(D)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Rotational Symmetry', M1, N1,
          'An unmarked square is rotated in its own plane about its centre through $450^\\circ$ clockwise. Which single turn produces the same final position for **each original corner**?',
          ['$90^\\circ$ clockwise', '$180^\\circ$ clockwise', '$90^\\circ$ anticlockwise', '$360^\\circ$ clockwise'], 0,
          '$$450^\\circ = 360^\\circ + 90^\\circ \\equiv 90^\\circ\\text{ clockwise}$$',
          'Reduce the rotation angle modulo $360^\\circ$ to preserve the exact position of every corner.',
          '$450^\\circ - 360^\\circ = 90^\\circ$ clockwise. Correct option: **(A)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Work & Time', M2, N2,
          'Two typists together complete a document in $6$ hours at constant rates. The faster typist alone could complete it in $10$ hours. How long would the slower typist take alone?',
          ['12 hours', '14 hours', '15 hours', '16 hours'], 2,
          '$$\\frac{1}{t} = \\frac{1}{6} - \\frac{1}{10} = \\frac{5 - 3}{30} = \\frac{2}{30} = \\frac{1}{15}$$',
          'Subtract the faster typist’s rate from the combined rate.',
          'Slower typist’s rate $= \\frac{1}{6} - \\frac{1}{10} = \\frac{1}{15}$ per hour, so it takes **15 hours**. Correct option: **(C)**.'
        ),
        qItem(7, 'Verbal Aptitude', 'Para-jumbles', M2, N2,
          'Four sentences describe the repair of a musical instrument.\n\nP. That test revealed that one string still slipped.\nQ. The player then tested all four strings.\nR. After the loose peg was tightened, the string held its pitch.\nS. A new set of strings was fitted to the instrument.\n\nWhich order gives the clearest account?',
          ['Q, P, S, R', 'S, Q, P, R', 'S, P, R, Q', 'P, S, Q, R'], 1,
          '',
          'Follow the chronological sequence: fitting strings (S) $\\to$ testing (Q) $\\to$ test result (P) $\\to$ fix (R).',
          'S introduces the new strings, Q (“then tested”) follows S, P (“That test”) refers to Q, and R resolves P. Order: **S, Q, P, R**. Correct option: **(B)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Probability & Linear Equations', M2, N2,
          'A bag contains ₹2 coins and ₹5 coins. There are $16$ coins worth ₹53 altogether. If one coin is chosen at random, what is the probability of choosing a ₹5 coin?',
          ['$\\dfrac{9}{16}$', '$\\dfrac{5}{16}$', '$\\dfrac{1}{2}$', '$\\dfrac{7}{16}$'], 3,
          '$$x + y = 16,\\quad 2x + 5y = 53 \\implies 2(16-y)+5y = 53 \\implies 3y = 21 \\implies y = 7$$',
          'Solve for the number of ₹5 coins ($y$) and divide by $16$.',
          '$3y = 53 - 32 = 21 \\implies y = 7$. Probability $= \\dfrac{7}{16}$. Correct option: **(D)**.'
        ),
        qItem(9, 'Spatial Aptitude', '3D Packing', M2, N2,
          'A solid rectangular brick measures $2\\ \\mathrm{cm}\\times3\\ \\mathrm{cm}\\times6\\ \\mathrm{cm}$. Identical bricks are packed without gaps into a cube of side $6\\ \\mathrm{cm}$. How many bricks fill the cube?',
          ['6', '8', '12', '18'], 0,
          '$$\\text{Bricks} = \\frac{6^3}{2 \\times 3 \\times 6} = \\frac{216}{36} = 6$$',
          'Since $2$, $3$, and $6$ all divide $6$, bricks pack cleanly with no gaps.',
          'Volume of cube $= 216\\ \\mathrm{cm^3}$; volume of one brick $= 36\\ \\mathrm{cm^3}$. Number of bricks $= 216/36 = 6$. Correct option: **(A)**.'
        ),
        qItem(10, 'Quantitative Aptitude', 'Quadratic Equations', M2, N2,
          'A number machine subtracts $2$ from its input and then squares the result. Two different real inputs give the output $49$. What is the sum of those inputs?',
          ['0', '2', '4', '14'], 2,
          '$$(x - 2)^2 = 49 \\implies x - 2 = \\pm 7 \\implies x = 9 \\text{ or } x = -5$$',
          'Solve $(x - 2)^2 = 49$ for both roots and add them.',
          'The two inputs are $2 + 7 = 9$ and $2 - 7 = -5$. Their sum is $9 + (-5) = 4$. Correct option: **(C)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 15
    // =========================================================================
    'gate-ga-mock-2027__mock-15': {
      testNo: 15,
      title: 'GATE GA Mock Test 15',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          '“The path was *barely* visible in the mist.” Which description best fits the sentence?',
          [
            'The path was easy to see.',
            'The path could just be seen.',
            'The path was entirely invisible.',
            'The path had no surface covering.'
          ], 1,
          '',
          '*Barely* means only just, almost not.',
          '“Barely visible” means **the path could just be seen**. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Grammar & Connectors', M1, N1,
          'Choose the expression that completes the sentence. “The panel objected to the proposal on the grounds ______ it would increase the waiting time.”',
          ['which', 'what', 'whose', 'that'], 3,
          '',
          '“On the grounds that …” introduces an appositive clause explaining the reason.',
          'The standard idiom is “on the grounds **that** …”. Correct option: **(D)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Profit & Loss', M1, N1,
          'A shop buys an item for ₹480 and sells it for ₹540. What is the profit as a percentage of the **purchase price**?',
          ['$12.5\\%$', '$11.1\\%$', '$15\\%$', '$20\\%$'], 0,
          '$$\\text{Profit\\%} = \\frac{540 - 480}{480} \\times 100\\% = \\frac{60}{480} \\times 100\\% = 12.5\\%$$',
          'Divide the profit by the cost (purchase) price and multiply by $100\\%$.',
          'Profit $= 540 - 480 = 60$. Percentage $= \\frac{60}{480} \\times 100\\% = \\frac{1}{8} \\times 100\\% = 12.5\\%$. Correct option: **(A)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Geometric Series', M1, N1,
          'The first term of a series is $18$. Each subsequent term is one-third of the preceding term. What is the sum of the first three terms?',
          ['24', '25', '26', '27'], 2,
          '$$18 + 6 + 2 = 26$$',
          'Compute the first three terms by dividing by $3$ twice, then sum.',
          'Terms are $18$, $18/3 = 6$, and $6/3 = 2$. Sum $= 18 + 6 + 2 = 26$. Correct option: **(C)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Displacement', M1, N1,
          'A walker travels $6$ blocks east, $2$ blocks north, $6$ blocks west and $5$ blocks south. Where does the walker finish relative to the starting point?',
          ['7 blocks south', '3 blocks south', '3 blocks north', '1 block west'], 1,
          '$$\\Delta x = 6 - 6 = 0,\\quad \\Delta y = 2 - 5 = -3$$',
          'Sum the east-west and north-south displacements separately.',
          'East-west: $6 - 6 = 0$. North-south: $2 - 5 = -3$, i.e., **3 blocks south**. Correct option: **(B)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Integer Partitions', M2, N2,
          'A carton contains $12$ cups. A seller wants to pack all the cups into smaller boxes, using only boxes that hold exactly $2$ cups or exactly $3$ cups. Each box used must be full, and at least one box of each size must be used. How many boxes will the seller use?',
          ['4', '6', '7', '5'], 3,
          '$$2x + 3y = 12,\\quad x \\ge 1,\\ y \\ge 1 \\implies x = 3,\\ y = 2 \\implies x + y = 5$$',
          'Solve $2x + 3y = 12$ in positive integers.',
          'Since $3y$ must be even and $3y < 12$, the only positive integer solution is $y = 2$, giving $2x = 6 \\implies x = 3$. Total boxes $= 3 + 2 = 5$. Correct option: **(D)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Mensuration (Circles)', M2, N2,
          'A circular badge has an outer radius of $5\\ \\mathrm{cm}$. A border of uniform width $1\\ \\mathrm{cm}$ runs around its inside edge. What fraction of the badge’s area is occupied by the border?',
          ['$\\dfrac{9}{25}$', '$\\dfrac{1}{5}$', '$\\dfrac{4}{25}$', '$\\dfrac{16}{25}$'], 0,
          '$$\\frac{\\pi(5^2 - 4^2)}{\\pi(5^2)} = \\frac{25 - 16}{25} = \\frac{9}{25}$$',
          'The inner unbordered circle has radius $5 - 1 = 4\\ \\mathrm{cm}$.',
          'Fraction $= \\frac{5^2 - 4^2}{5^2} = \\frac{9}{25}$. Correct option: **(A)**.'
        ),
        qItem(8, 'Analytical Aptitude', 'Deductive Logic', M2, N2,
          'An announcement says, “The morning train will stop at Hill Road on weekdays except when track repairs are in progress.” Assume that today is a weekday and the stated exception is the only one. The train passed Hill Road without stopping. What follows?',
          [
            'The train was running late.',
            'No passengers were waiting.',
            'Track repairs were in progress.',
            'Hill Road had been removed permanently from the route.'
          ], 2,
          '',
          'Since it is a weekday and the only exception to stopping is track repairs, not stopping implies track repairs were in progress.',
          'By elimination of any other exception, **Track repairs were in progress.** Correct option: **(C)**.'
        ),
        qItem(9, 'Quantitative Aptitude', 'Mean & Median', M2, N2,
          'A researcher lists six observations in increasing order. The two middle observations are $14$ and $20$. A correction increases the largest observation by $12$ and leaves the rankings unchanged. By how much do the mean and median increase?',
          [
            'Mean by 12, median by 0',
            'Mean by 2, median by 0',
            'Mean by 2, median by 6',
            'Mean by 0, median by 2'
          ], 1,
          '$$\\Delta\\text{Mean} = \\frac{12}{6} = 2,\\quad \\Delta\\text{Median} = 0$$',
          'Increasing the sum of $6$ values by $12$ increases the mean by $12/6$; since the middle two values are unchanged, the median is unchanged.',
          'Mean increases by $12/6 = 2$; median remains $(14+20)/2 = 17$ (increase $= 0$). Correct option: **(B)**.'
        ),
        qItem(10, 'Analytical Aptitude', 'State Transitions', M2, N2,
          'Three switches P, Q and R are initially off. Operation X reverses the states of P and Q. Operation Y reverses the states of Q and R. After X, Y and X are performed in that order, which switches are on?',
          ['P only', 'P and R only', 'All three', 'Q and R only'], 3,
          '$$(0,0,0) \\xrightarrow{X} (1,1,0) \\xrightarrow{Y} (1,0,1) \\xrightarrow{X} (0,1,1)$$',
          'Toggle each switch modulo 2: P is toggled twice (off), Q is toggled three times (on), R is toggled once (on).',
          'Initial: $(\\text{off}, \\text{off}, \\text{off})$. After X: $(\\text{on}, \\text{on}, \\text{off})$. After Y: $(\\text{on}, \\text{off}, \\text{on})$. After X: $(\\text{off}, \\text{on}, \\text{on})$. Thus **Q and R only** are on. Correct option: **(D)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 16
    // =========================================================================
    'gate-ga-mock-2027__mock-16': {
      testNo: 16,
      title: 'GATE GA Mock Test 16',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          '“The extra bus made the old shuttle service *redundant*.” Which meaning fits the sentence?',
          ['More frequent', 'More expensive', 'No longer needed', 'Temporarily delayed'], 2,
          '',
          '*Redundant* means superfluous or no longer needed because something else performs the function.',
          'The extra bus replaced the need for the old shuttle, making it **no longer needed**. Correct option: **(C)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Subject-Verb Agreement', M1, N1,
          'Choose the grammatically correct sentence.',
          [
            'Each of the two doors has a separate key.',
            'Each of the two doors have a separate key.',
            'Each of the two door has a separate key.',
            'Each of the two doors having a separate key.'
          ], 0,
          '',
          '“Each of + plural noun” takes a singular verb (*has*).',
          '“Each of the two doors **has** a separate key” has both the plural noun “doors” and singular verb “has.” Correct option: **(A)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Fractions & Decimals', M1, N1,
          'The decimal expansion of $\\dfrac{3}{8}$ is multiplied by $100$. What is the result?',
          ['$3.75$', '$0.375$', '$375$', '$37.5$'], 3,
          '$$\\frac{3}{8} \\times 100 = 0.375 \\times 100 = 37.5$$',
          'Convert $\\frac{3}{8}$ to $0.375$ and multiply by $100$.',
          '$\\frac{3}{8} = 0.375$, and $0.375 \\times 100 = 37.5$. Correct option: **(D)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Perimeter & Polygons', M1, N1,
          'A wire of length $36\\ \\mathrm{cm}$ is bent into an equilateral triangle. It is then straightened and bent into a square. How much shorter is one side of the square than one side of the triangle?',
          ['$2\\ \\mathrm{cm}$', '$3\\ \\mathrm{cm}$', '$4\\ \\mathrm{cm}$', '$6\\ \\mathrm{cm}$'], 1,
          '$$s_{\\triangle} = \\frac{36}{3} = 12\\ \\mathrm{cm},\\quad s_{\\square} = \\frac{36}{4} = 9\\ \\mathrm{cm}$$',
          'Divide the perimeter $36\\ \\mathrm{cm}$ by $3$ for the triangle and by $4$ for the square.',
          'Difference $= 12 - 9 = 3\\ \\mathrm{cm}$. Correct option: **(B)**.'
        ),
        qItem(5, 'Analytical Aptitude', 'Calendar / Days', M1, N1,
          'If yesterday was two days before Friday, what day is tomorrow?',
          ['Wednesday', 'Thursday', 'Friday', 'Saturday'], 2,
          '',
          'Two days before Friday is Wednesday; if yesterday was Wednesday, today is Thursday, so tomorrow is Friday.',
          'Yesterday = Wednesday $\\implies$ Today = Thursday $\\implies$ Tomorrow = **Friday**. Correct option: **(C)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Speed, Time & Distance', M2, N2,
          'A train $150\\ \\mathrm{m}$ long passes a stationary observer in $10$ seconds. At the same constant speed, it takes $22$ seconds to pass a platform completely. What is the platform’s length?',
          ['$180\\ \\mathrm{m}$', '$150\\ \\mathrm{m}$', '$220\\ \\mathrm{m}$', '$330\\ \\mathrm{m}$'], 0,
          '$$v = \\frac{150}{10} = 15\\ \\mathrm{m/s},\\quad 150 + L = 15 \\times 22 = 330 \\implies L = 180\\ \\mathrm{m}$$',
          'Find the train’s speed from passing the observer, then use total distance $= L_{\\text{train}} + L_{\\text{platform}}$.',
          'Speed $= 150/10 = 15\\ \\mathrm{m/s}$. In $22$ s, train covers $15 \\times 22 = 330\\ \\mathrm{m}$. Platform length $= 330 - 150 = 180\\ \\mathrm{m}$. Correct option: **(A)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Age Problems', M2, N2,
          'The sum of the ages of a parent and child is $50$ years. Five years ago, the parent was four times as old as the child. What is the child’s present age?',
          ['10 years', '11 years', '12 years', '13 years'], 3,
          '$$P + C = 50,\\quad P - 5 = 4(C - 5)$$',
          'Five years ago, the sum of their ages was $50 - 10 = 40$, split in the ratio $4:1$.',
          'Five years ago: $4(C-5) + (C-5) = 40 \\implies 5(C-5) = 40 \\implies C - 5 = 8 \\implies C = 13$ years. Correct option: **(D)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Probability', M2, N2,
          'A coin is tossed three times. All eight ordered outcomes are equally likely. What is the probability that the **first and last** tosses give the same result?',
          ['$\\dfrac{1}{4}$', '$\\dfrac{1}{2}$', '$\\dfrac{3}{8}$', '$\\dfrac{3}{4}$'], 1,
          '$$P(\\text{1st} = \\text{3rd}) = \\frac{4}{8} = \\frac{1}{2}$$',
          'The first and third tosses match in HHH, HTH, TTT, THT ($4$ out of $8$ outcomes).',
          '$4$ favourable outcomes out of $8$ gives $\\dfrac{4}{8} = \\dfrac{1}{2}$. Correct option: **(B)**.'
        ),
        qItem(9, 'Analytical Aptitude', 'Sufficiency & Logic', M2, N2,
          'A theatre has two entrances. Everyone who entered through the east entrance received a green slip. Green slips were also available at the information desk after entry. A visitor is holding a green slip. Which additional fact is sufficient to conclude that the visitor used the east entrance? Assume these were the only two sources of green slips and nobody transferred a slip.',
          [
            'The information desk was open.',
            'The visitor entered before noon.',
            'The visitor did not collect a slip from the information desk.',
            'Some visitors used the west entrance.'
          ], 2,
          '',
          'With only two possible sources of green slips, ruling out one source forces the other.',
          'If the visitor holds a green slip and **did not collect a slip from the information desk**, the only remaining source is the east entrance. Correct option: **(C)**.'
        ),
        qItem(10, 'Spatial Aptitude', '3D Surface Area', M2, N2,
          'Two solid cubes of side $3\\ \\mathrm{cm}$ are joined along one complete face. How many square centimetres of the **combined original surface area** become hidden inside the new solid?',
          ['$18\\ \\mathrm{cm^2}$', '$9\\ \\mathrm{cm^2}$', '$27\\ \\mathrm{cm^2}$', '$36\\ \\mathrm{cm^2}$'], 0,
          '$$\\text{Hidden area} = 2 \\times (3 \\times 3) = 18\\ \\mathrm{cm^2}$$',
          'Joining two cubes along one face hides one face of each cube (two faces total).',
          'Area of one face $= 3^2 = 9\\ \\mathrm{cm^2}$. Two faces are hidden, so $2 \\times 9 = 18\\ \\mathrm{cm^2}$. Correct option: **(A)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 17
    // =========================================================================
    'gate-ga-mock-2027__mock-17': {
      testNo: 17,
      title: 'GATE GA Mock Test 17',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Phrasal Verbs', M1, N1,
          '“The second experiment *bore out* the team’s prediction.” What did the second experiment do?',
          [
            'Delayed the prediction',
            'Supplied evidence supporting the prediction',
            'Replaced the prediction with a new one',
            'Made the prediction harder to understand'
          ], 1,
          '',
          'To *bear out* a claim or prediction means to confirm or support it with evidence.',
          '*Bore out* means **supplied evidence supporting the prediction**. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Confusable Words', M1, N1,
          'Choose the correct pair. “The committee will ______ the proposal. Its decision may ______ the opening date.”',
          ['except, effect', 'accept, effect', 'except, affect', 'accept, affect'], 3,
          '',
          '*Accept* means to approve/receive; *affect* is the verb meaning to influence.',
          '“will **accept** the proposal” and “may **affect** the opening date.” Correct option: **(D)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Logarithms', M1, N1,
          'If $\\log_2 x = 5$, what is $\\log_2(x/4)$?',
          ['3', '1', '5', '7'], 0,
          '$$\\log_2\\!\\left(\\frac{x}{4}\\right) = \\log_2 x - \\log_2 4 = 5 - 2 = 3$$',
          'Use the quotient rule $\\log_b(a/c) = \\log_b a - \\log_b c$.',
          '$\\log_2(x/4) = \\log_2 x - \\log_2 4 = 5 - 2 = 3$. Correct option: **(A)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Linear Equations', M1, N1,
          'A $40\\ \\mathrm{cm}$ ribbon is cut once. The longer piece is $8\\ \\mathrm{cm}$ longer than the shorter piece. What is the length of the shorter piece?',
          ['$12\\ \\mathrm{cm}$', '$14\\ \\mathrm{cm}$', '$16\\ \\mathrm{cm}$', '$18\\ \\mathrm{cm}$'], 2,
          '$$s + (s + 8) = 40 \\implies 2s = 32 \\implies s = 16\\ \\mathrm{cm}$$',
          'Let the shorter piece be $s$; then the longer piece is $s + 8$.',
          '$2s + 8 = 40 \\implies 2s = 32 \\implies s = 16\\ \\mathrm{cm}$. Correct option: **(C)**.'
        ),
        qItem(5, 'Spatial Aptitude', 'Mirror Reversal', M1, N1,
          'A stamp makes an impression that reverses left and right. To print the word **INK**, what must the order of the three letters be from left to right on the stamping surface, viewed directly? Consider only letter order.',
          ['IKN', 'KNI', 'NKI', 'KIN'], 1,
          '',
          'Left-right reversal reverses the sequence of letters from INK to KNI.',
          'Reversing the letter order of **INK** gives **KNI**. Correct option: **(B)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Mixtures & Alligation', M2, N2,
          'A farmer mixes grain costing ₹32 per kilogram with grain costing ₹44 per kilogram. How many kilograms of the costlier grain must be included in a $30\\ \\mathrm{kg}$ mixture costing ₹40 per kilogram?',
          ['10', '15', '18', '20'], 3,
          '$$32(30 - x) + 44x = 40 \\times 30 \\implies 12x = 240 \\implies x = 20\\ \\mathrm{kg}$$',
          'Set up the weighted-average cost equation for $x\\ \\mathrm{kg}$ of the ₹44/kg grain.',
          '$960 - 32x + 44x = 1200 \\implies 12x = 240 \\implies x = 20$. Correct option: **(D)**.'
        ),
        qItem(7, 'Quantitative Aptitude', '1D Coordinate Geometry', M2, N2,
          'On a straight road, villages A, B and C occur in that order. A milestone at B gives the distances to A and C as $14\\ \\mathrm{km}$ and $22\\ \\mathrm{km}$. Starting at B, how far and in which direction must a cyclist travel to be equally distant from A and C?',
          ['4 km towards C', '4 km towards A', '8 km towards C', '8 km towards A'], 0,
          '$$\\text{Total } AC = 14 + 22 = 36\\ \\mathrm{km},\\quad \\text{Midpoint from A} = 18\\ \\mathrm{km}$$',
          'Place A at $0$, B at $14$, C at $36$; the midpoint of AC is at $18$.',
          'The midpoint is at $18\\ \\mathrm{km}$ from A, which is $18 - 14 = 4\\ \\mathrm{km}$ from B towards C. Correct option: **(A)**.'
        ),
        qItem(8, 'Analytical Aptitude', 'Data Interpretation & Logic', M2, N2,
          'A study compares the reading times of the same ten students before and after a change in page layout. The group’s **total** reading time falls. Which statement must be true?',
          [
            'Every student read faster after the change.',
            'Exactly five students read faster.',
            'At least one student took less time after the change.',
            'The slowest student before the change became the fastest.'
          ], 2,
          '',
          'If no student took less time, the total reading time could not decrease.',
          'For the sum of $10$ times to decrease, **at least one student took less time after the change**. Correct option: **(C)**.'
        ),
        qItem(9, 'Quantitative Aptitude', 'Permutations', M2, N2,
          'Three distinct letters are chosen from A, B, C and D and arranged in a row. How many arrangements contain A but do not begin with A?',
          ['6', '12', '18', '24'], 1,
          '$$\\text{Positions for A: } 2 \\times \\text{remaining 2 slots: } 3 \\times 2 = 12$$',
          'Place A in either the 2nd or 3rd position ($2$ choices), then fill the remaining two positions from $\\{B,C,D\\}$.',
          '$2 \\times (3 \\times 2) = 12$ arrangements. Correct option: **(B)**.'
        ),
        qItem(10, 'Quantitative Aptitude', 'Euclidean Algorithm', M2, N2,
          'A machine shows a pair of positive integers. At each move, the larger integer is replaced by its difference from the smaller integer. The smaller integer is retained. Starting from $(18, 12)$, what is the first pair with equal entries?',
          ['$(2,2)$', '$(3,3)$', '$(12,12)$', '$(6,6)$'], 3,
          '$$(18, 12) \\to (6, 12) \\to (6, 6)$$',
          'Apply the subtraction step until both numbers are equal (which equals $\\gcd(18,12)$).',
          'Step 1: $18 - 12 = 6$, pair becomes $(6, 12)$. Step 2: $12 - 6 = 6$, pair becomes **$(6, 6)$**. Correct option: **(D)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 18
    // =========================================================================
    'gate-ga-mock-2027__mock-18': {
      testNo: 18,
      title: 'GATE GA Mock Test 18',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          '“The author’s reply was *measured*, even though the criticism was harsh.” Here, *measured* most nearly means ______.',
          [
            'calm and carefully considered',
            'expressed using numerical units',
            'unusually lengthy',
            'difficult to hear'
          ], 0,
          '',
          'In describing a reply or tone, *measured* means restrained, calm, and deliberate.',
          'The contrast with “harsh” confirms **calm and carefully considered**. Correct option: **(A)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Grammar & Usage', M1, N1,
          'Choose the sentence in which *since* clearly gives a **reason**.',
          [
            'The station has stood here since 1980.',
            'We have waited here since dawn.',
            'Since the bridge is closed, we must take the ferry.',
            'Three days have passed since the bridge reopened.'
          ], 2,
          '',
          '*Since* can indicate time (“from then until now”) or cause (“because”).',
          'In **(C)**, “Since the bridge is closed” means “Because the bridge is closed.” Correct option: **(C)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Arithmetic Progression', M1, N1,
          'A light flashes at times $0, 4, 8, 12, \\ldots$ seconds. How many flashes occur from $t = 0$ through $t = 60\\ \\mathrm{s}$, including both endpoints?',
          ['14', '16', '15', '17'], 1,
          '$$n = \\frac{60 - 0}{4} + 1 = 15 + 1 = 16$$',
          'Count multiples of $4$ from $0$ to $60$ inclusive: $4k$ for $k = 0, 1, \\ldots, 15$.',
          '$\\frac{60}{4} + 1 = 16$ flashes. Correct option: **(B)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Linear Equations', M1, N1,
          'A number is increased by $6$ and the result is divided by $3$. The final result is $9$. What was the original number?',
          ['9', '15', '18', '21'], 3,
          '$$\\frac{x + 6}{3} = 9 \\implies x + 6 = 27 \\implies x = 21$$',
          'Reverse the operations: multiply $9$ by $3$, then subtract $6$.',
          '$9 \\times 3 - 6 = 27 - 6 = 21$. Correct option: **(D)**.'
        ),
        qItem(5, 'Spatial Aptitude', '2D Rotation', M1, N1,
          'A rectangular card has four different words printed along its four edges. Initially, **RAIN** is on the top edge and **WIND** is on the right edge. The card is rotated in its plane until **WIND** is on the top edge. Where is **RAIN** now?',
          ['Left edge', 'Right edge', 'Bottom edge', 'Top edge'], 0,
          '',
          'Moving the right edge to the top edge is a $90^\\circ$ anticlockwise rotation.',
          'Rotating $90^\\circ$ anticlockwise moves Top (**RAIN**) to the **Left edge**. Correct option: **(A)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Weighted Averages', M2, N2,
          'A ticket counter sells adult tickets for ₹80 and student tickets for ₹50. On Monday, it sold equal numbers of the two tickets. On Tuesday, it sold the same total number of tickets, but students bought three-quarters of them. By how much did the **average revenue per ticket** fall?',
          ['₹5.00', '₹10.00', '₹7.50', '₹15.00'], 2,
          '$$\\text{Mon avg} = \\frac{80+50}{2} = 65,\\quad \\text{Tue avg} = \\frac{1}{4}(80) + \\frac{3}{4}(50) = 20 + 37.50 = 57.50$$',
          'Compute the weighted average price per ticket for each day and take the difference.',
          'Fall $= 65.00 - 57.50 = \\text{₹}7.50$. Correct option: **(C)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Probability', M2, N2,
          'Three reviewers independently vote *yes* or *no* on an entry. The entry passes if it receives at least two *yes* votes. Reviewer P has already voted *yes*. For each of Q and R, either vote is equally likely. What is the probability that the entry passes?',
          ['$\\dfrac{1}{2}$', '$\\dfrac{3}{4}$', '$\\dfrac{2}{3}$', '$\\dfrac{7}{8}$'], 1,
          '$$P(\\text{at least one yes from Q, R}) = 1 - P(\\text{both no}) = 1 - \\frac{1}{4} = \\frac{3}{4}$$',
          'Since P already voted *yes*, the entry passes unless both Q and R vote *no*.',
          '$P(Q=\\text{no}, R=\\text{no}) = \\frac{1}{2}\\times\\frac{1}{2} = \\frac{1}{4}$, so $P(\\text{pass}) = 1 - \\frac{1}{4} = \\dfrac{3}{4}$. Correct option: **(B)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Geometry & Algebra', M2, N2,
          'A rectangle has a perimeter of $34\\ \\mathrm{cm}$ and a diagonal of $13\\ \\mathrm{cm}$. What is its area?',
          ['$48\\ \\mathrm{cm^2}$', '$52\\ \\mathrm{cm^2}$', '$65\\ \\mathrm{cm^2}$', '$60\\ \\mathrm{cm^2}$'], 3,
          '$$l + w = 17,\\quad l^2 + w^2 = 169 \\implies lw = \\frac{(l+w)^2 - (l^2+w^2)}{2} = \\frac{289 - 169}{2} = 60$$',
          'Use $(l+w)^2 = l^2 + w^2 + 2lw$ to find the area $lw$.',
          '$lw = \\frac{17^2 - 13^2}{2} = \\frac{289 - 169}{2} = 60\\ \\mathrm{cm^2}$. Correct option: **(D)**.'
        ),
        qItem(9, 'Quantitative Aptitude', 'Divisibility', M2, N2,
          'An archive numbers its drawers consecutively from $1$. A visitor says, “The drawer I used has a number divisible by $3$ and by $5$, but not by $2$.” Which is the **smallest** drawer number greater than $20$ that fits the description?',
          ['45', '30', '60', '75'], 0,
          '$$\\text{Odd multiples of } 15:\\ 15, 45, 75, \\ldots$$',
          'A number divisible by $3$ and $5$ is a multiple of $15$; not divisible by $2$ means it is odd.',
          'Multiples of $15$ greater than $20$ are $30$ (even), **$45$** (odd), $60$ (even), $75$ (odd). Smallest is **45**. Correct option: **(A)**.'
        ),
        qItem(10, 'Spatial Aptitude', 'Paper Folding & Punching', M2, N2,
          'A sheet is folded once so that its left half lies exactly over its right half. Two small holes are punched through both layers at different heights, away from the fold and edges. After unfolding, how many distinct straight lines **parallel to the fold** can pass through at least two hole centres if both punches were made at the same perpendicular distance from the fold?',
          ['0', '1', '2', '4'], 2,
          '',
          'Unfolding creates two pairs of holes: one pair on the left half and one pair on the right half, each at the same distance from the fold.',
          'The two holes on the right half share one vertical line parallel to the fold, and their two mirror images on the left half share a second vertical line parallel to the fold. Thus there are **2** such lines. Correct option: **(C)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 19
    // =========================================================================
    'gate-ga-mock-2027__mock-19': {
      testNo: 19,
      title: 'GATE GA Mock Test 19',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary', M1, N1,
          '“The proposal was rejected *outright*.” Which meaning best fits the sentence?',
          [
            'It was rejected by a narrow majority.',
            'It was rejected completely.',
            'It was rejected after an appeal.',
            'It was rejected by an external reviewer.'
          ], 1,
          '',
          '*Outright* as an adverb means completely, immediately, and without reservation.',
          '“Rejected outright” means **it was rejected completely**. Correct option: **(B)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Conditionals (Subjunctive)', M1, N1,
          'Choose the correct form. “If the instrument ______ more sensitive, it could detect the weaker signal.”',
          ['has been', 'will be', 'is being', 'were'], 3,
          '',
          'A second-conditional counterfactual (“could detect”) uses the past subjunctive *were*.',
          '“If the instrument **were** more sensitive, it could detect…” Correct option: **(D)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Averages', M1, N1,
          'Four positive numbers have a mean of $15$. A fifth number is added and the mean remains $15$. What is the fifth number?',
          ['15', '12', '18', '20'], 0,
          '$$\\text{New sum} - \\text{Old sum} = 5(15) - 4(15) = 15$$',
          'Adding a value equal to the existing mean leaves the mean unchanged.',
          'The fifth number must equal the mean, **$15$**. Correct option: **(A)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Circular Counting', M1, N1,
          'A half-turn on a circular dial moves a pointer from mark $3$ to mark $11$. The marks are equally spaced and numbered consecutively around the dial. How many marks are on the dial?',
          ['8', '14', '16', '22'], 2,
          '$$\\text{Half-turn} = 11 - 3 = 8\\text{ intervals} \\implies \\text{Total} = 2 \\times 8 = 16$$',
          'A half-turn spans half the total number of intervals around the dial.',
          'Half the dial is $11 - 3 = 8$ marks, so the full dial has $2 \\times 8 = 16$ marks. Correct option: **(C)**.'
        ),
        qItem(5, 'Analytical Aptitude', 'Letter Ordering', M1, N1,
          'The letters in **SALT** are placed in alphabetical order. How many letters occupy the same position as in the original word?',
          ['Zero', 'One', 'Two', 'Three'], 1,
          '$$\\text{Original: S A L T}\\quad \\text{Alphabetical: A L S T}$$',
          'Sort S, A, L, T alphabetically and compare position by position.',
          'Comparing **S A L T** with **A L S T**, only **T** (4th position) stays in the same place. So **One** letter. Correct option: **(B)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Arithmetic Series', M2, N2,
          'A hall has $12$ rows. The first row has $14$ seats, and each successive row has $2$ more seats than the preceding row. How many seats are there altogether?',
          ['276', '288', '312', '300'], 3,
          '$$S_{12} = \\frac{12}{2}\\left[2(14) + (12-1)(2)\\right] = 6(28 + 22) = 6 \\times 50 = 300$$',
          'Use the arithmetic series sum formula $S_n = \\frac{n}{2}[2a + (n-1)d]$.',
          'With $a = 14, d = 2, n = 12$: $S_{12} = 6(28 + 22) = 300$. Correct option: **(D)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Relative Speed', M2, N2,
          'Two villages are $24\\ \\mathrm{km}$ apart. One cyclist leaves the first village at 8:00 a.m. at $6\\ \\mathrm{km/h}$. Another leaves the second village at 9:00 a.m. at $12\\ \\mathrm{km/h}$. They ride towards each other along the same road. At what time do they meet?',
          ['10:00 a.m.', '9:30 a.m.', '10:20 a.m.', '10:30 a.m.'], 0,
          '$$\\text{Remaining at 9:00 a.m.} = 24 - 6(1) = 18\\ \\mathrm{km},\\quad t = \\frac{18}{6 + 12} = 1\\ \\mathrm{h}$$',
          'Account for the first cyclist’s $1$-hour head start, then divide the remaining distance by their combined speed.',
          'By 9:00 a.m., the first cyclist covers $6\\ \\mathrm{km}$, leaving $18\\ \\mathrm{km}$. Combined speed $= 6 + 12 = 18\\ \\mathrm{km/h}$, so they meet $1$ hour later at **10:00 a.m.** Correct option: **(A)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Permutations', M2, N2,
          'A collector has five distinct stamps. She places one stamp on each of two envelopes addressed to two different people. One particular stamp must remain unused. How many different assignments are possible?',
          ['6', '8', '12', '20'], 2,
          '$$P(4, 2) = 4 \\times 3 = 12$$',
          'Exclude the unused stamp, leaving $4$ distinct stamps to assign to $2$ distinct envelopes.',
          '$4$ choices for the first envelope and $3$ for the second: $4 \\times 3 = 12$. Correct option: **(C)**.'
        ),
        qItem(9, 'Analytical Aptitude', 'Logical Deduction', M2, N2,
          'A passage states, “The first edition contained a map. The map was removed from every copy of the second edition. Some copies of the first edition have since lost their maps.” A copy from one of these two editions has no map. Which conclusion follows?',
          [
            'It must belong to the second edition.',
            'Either edition is possible.',
            'It must belong to the first edition.',
            'Its map must have been removed after purchase.'
          ], 1,
          '',
          'Both editions have copies without maps (all second-edition copies, and some first-edition copies).',
          'Because a mapless copy can come from either edition, **Either edition is possible.** Correct option: **(B)**.'
        ),
        qItem(10, 'Spatial Aptitude', '3D Geometry (Cubes)', M2, N2,
          'A $12\\ \\mathrm{cm}$ cube is cut all the way through by three planes. The planes are mutually perpendicular, and each passes through the cube’s centre parallel to one pair of opposite faces. What is the **sum of the lengths of all 12 edges of one resulting piece**?',
          ['$24\\ \\mathrm{cm}$', '$36\\ \\mathrm{cm}$', '$48\\ \\mathrm{cm}$', '$72\\ \\mathrm{cm}$'], 3,
          '$$\\text{Each small cube has side } \\frac{12}{2} = 6\\ \\mathrm{cm} \\implies 12 \\times 6 = 72\\ \\mathrm{cm}$$',
          'Three mutually perpendicular planes through the centre divide the $12\\ \\mathrm{cm}$ cube into $8$ cubes of side $6\\ \\mathrm{cm}$.',
          'One resulting piece is a $6\\ \\mathrm{cm}$ cube, which has $12$ edges of length $6\\ \\mathrm{cm}$: $12 \\times 6 = 72\\ \\mathrm{cm}$. Correct option: **(D)**.'
        )
      ]
    },

    // =========================================================================
    // MOCK TEST 20
    // =========================================================================
    'gate-ga-mock-2027__mock-20': {
      testNo: 20,
      title: 'GATE GA Mock Test 20',
      durationMin: 25,
      questions: [
        qItem(1, 'Verbal Aptitude', 'Vocabulary & Logic', M1, N1,
          'A reviewer writes, “The evidence is *consistent with* the claim.” Which interpretation is most accurate?',
          [
            'The evidence can fit the claim.',
            'The evidence proves that no other claim can fit.',
            'The evidence contradicts the claim.',
            'The reviewer has withdrawn the claim.'
          ], 0,
          '',
          '*Consistent with* means compatible with or not contradicting—it does not prove uniqueness.',
          'The evidence does not contradict the claim, so **the evidence can fit the claim**. Correct option: **(A)**.'
        ),
        qItem(2, 'Verbal Aptitude', 'Parallel Comparisons', M1, N1,
          'Select the sentence with the correct comparison.',
          [
            'The altitude of town P is higher than town Q.',
            'The altitude of town P is higher than the people of town Q.',
            'The altitude of town P is higher than that of town Q.',
            'The altitude of town P is higher than those who live in town Q.'
          ], 2,
          '',
          'Compare like with like: *altitude* of town P must be compared with *that* (the altitude) of town Q.',
          'Only **(C)** properly compares “altitude of town P” with “**that** of town Q.” Correct option: **(C)**.'
        ),
        qItem(3, 'Quantitative Aptitude', 'Powers of 2', M1, N1,
          'A positive integer $n$ satisfies $2^n < 40 < 2^{n+1}$. What is $n$?',
          ['4', '5', '6', '7'], 1,
          '$$2^5 = 32 < 40 < 64 = 2^6 \\implies n = 5$$',
          'Find the consecutive powers of $2$ that bracket $40$.',
          '$2^5 = 32 < 40 < 2^6 = 64$, so $n = 5$. Correct option: **(B)**.'
        ),
        qItem(4, 'Quantitative Aptitude', 'Intervals & Spacing', M1, N1,
          'A measuring tape is marked every $2.5\\ \\mathrm{cm}$, starting at zero. What is the distance between the **third** and **ninth** marks, counting zero as the first mark?',
          ['$12.5\\ \\mathrm{cm}$', '$17.5\\ \\mathrm{cm}$', '$20\\ \\mathrm{cm}$', '$15\\ \\mathrm{cm}$'], 3,
          '$$(9 - 3) \\times 2.5 = 6 \\times 2.5 = 15\\ \\mathrm{cm}$$',
          'Between the 3rd and 9th marks there are $9 - 3 = 6$ intervals of $2.5\\ \\mathrm{cm}$ each.',
          '$6 \\times 2.5 = 15\\ \\mathrm{cm}$. Correct option: **(D)**.'
        ),
        qItem(5, 'Analytical Aptitude', 'Pigeonhole Principle', M1, N1,
          'A box contains only white and black buttons. What is the smallest number of buttons that must be drawn without looking to guarantee that at least two have the same colour? Assume the box contains many buttons of each colour.',
          ['3', '2', '4', '5'], 0,
          '$$\\text{Colors} = 2 \\implies \\text{Draws needed} = 2 + 1 = 3$$',
          'By the Pigeonhole Principle, with $2$ colours, drawing $3$ buttons guarantees at least two share a colour.',
          'With $2$ buttons you could get one white and one black; the **3rd** button must match one of them. Correct option: **(A)**.'
        ),
        qItem(6, 'Quantitative Aptitude', 'Percentages & Discounts', M2, N2,
          'A bookseller increases a book’s marked price by $20\\%$ and then gives a discount on the increased price. The final selling price is $90\\%$ of the original marked price. What discount was given on the increased price?',
          ['10%', '20%', '25%', '30%'], 2,
          '$$1.20(1 - d) = 0.90 \\implies 1 - d = \\frac{0.90}{1.20} = 0.75 \\implies d = 25\\%$$',
          'Let the original price be $100$; increased price is $120$, final price is $90$.',
          'Discount $= \\frac{120 - 90}{120} \\times 100\\% = \\frac{30}{120} \\times 100\\% = 25\\%$. Correct option: **(C)**.'
        ),
        qItem(7, 'Quantitative Aptitude', 'Mixtures & Concentration', M2, N2,
          'A tank contains $24$ litres of a salt solution in which $25\\%$ of the volume is salt. Assuming volumes add, how much pure water must be added to reduce the salt concentration to $15\\%$?',
          ['12 litres', '16 litres', '18 litres', '20 litres'], 1,
          '$$\\text{Salt} = 0.25 \\times 24 = 6\\ \\mathrm{L},\\quad \\frac{6}{24 + w} = 0.15 \\implies 24 + w = 40 \\implies w = 16\\ \\mathrm{L}$$',
          'The volume of salt remains constant at $6$ litres while pure water $w$ is added.',
          '$0.15(24 + w) = 6 \\implies 24 + w = 40 \\implies w = 16$ litres. Correct option: **(B)**.'
        ),
        qItem(8, 'Quantitative Aptitude', 'Inclusion-Exclusion', M2, N2,
          'A corridor has doors numbered $1$ through $40$. A caretaker marks every door whose number is a multiple of $4$ and every door whose number is a multiple of $6$. How many **different** doors receive a mark?',
          ['10', '12', '16', '13'], 3,
          '$$\\left\\lfloor\\frac{40}{4}\\right\\rfloor + \\left\\lfloor\\frac{40}{6}\\right\\rfloor - \\left\\lfloor\\frac{40}{12}\\right\\rfloor = 10 + 6 - 3 = 13$$',
          'Use inclusion-exclusion with $\\operatorname{LCM}(4,6) = 12$.',
          'Multiples of $4$: $10$. Multiples of $6$: $6$. Multiples of $12$: $3$. Total $= 10 + 6 - 3 = 13$. Correct option: **(D)**.'
        ),
        qItem(9, 'Quantitative Aptitude', 'Pythagorean Theorem', M2, N2,
          'A square courtyard has side $10\\ \\mathrm{m}$. A person starts at one corner and walks $10\\ \\mathrm{m}$ along one side, then $5\\ \\mathrm{m}$ along the next side. What is the straight-line distance from the starting corner to the final position?',
          ['$5\\sqrt{5}\\ \\mathrm{m}$', '$5\\sqrt{3}\\ \\mathrm{m}$', '$10\\sqrt{2}\\ \\mathrm{m}$', '$15\\ \\mathrm{m}$'], 0,
          '$$d = \\sqrt{10^2 + 5^2} = \\sqrt{125} = 5\\sqrt{5}\\ \\mathrm{m}$$',
          'The two legs of the walk are perpendicular ($10\\ \\mathrm{m}$ and $5\\ \\mathrm{m}$).',
          '$d = \\sqrt{10^2 + 5^2} = \\sqrt{100 + 25} = \\sqrt{125} = 5\\sqrt{5}\\ \\mathrm{m}$. Correct option: **(A)**.'
        ),
        qItem(10, 'Analytical Aptitude', 'Propositional Logic', M2, N2,
          'Three lights P, Q and R can each be on or off. A valid setting obeys all three conditions. If P is on, Q must be on. If Q is on, R must be off. At least two lights must be on. Which is the only valid setting?',
          [
            'P and R on, Q off',
            'Q and R on, P off',
            'P and Q on, R off',
            'P, Q and R all on'
          ], 2,
          '',
          'Check each condition: if Q is on, R must be off; with at least two lights on, P and Q must be on and R off.',
          '(A) violates $P \\implies Q$. (B) and (D) violate $Q \\implies \\neg R$. Only **(C) P and Q on, R off** satisfies all three conditions. Correct option: **(C)**.'
        )
      ]
    }
  };
})(window);
