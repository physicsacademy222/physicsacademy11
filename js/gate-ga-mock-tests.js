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
    }
  };
})(window);
