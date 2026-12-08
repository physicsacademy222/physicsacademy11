/**
 * CSIR-NET General Aptitude 2027 — Test Series (01–05)
 * 40 Marks | 30 Minutes | 20 MCQs per Test (+2 / -0.5)
 */
(function (global) {
  'use strict';

  function qMCQ(num, text, options, correctOption) {
    return {
      id: 'q' + num,
      questionNumber: num,
      section: 'Part A – General Aptitude',
      type: 'MCQ',
      topic: 'General Aptitude',
      subtopic: 'Part A',
      questionText: text,
      options: options,
      correctOption: correctOption,
      positiveMarks: 2,
      negativeMarks: 0.5
    };
  }

  global.CSIR_GA_TS_2027_DATA = {
    'csir-net-ga-dec-2026__test-01': {
      title: 'CSIR-NET General Aptitude – Test Series 1',
      durationMinutes: 30,
      totalMarks: 40,
      questions: [
        qMCQ(1, 'A tank of capacity 240 litres is filled by a pipe at the rate of 18 litres per minute. A leakage removes 6 litres per minute. How much time is required to fill the empty tank?', ['12 minutes', '15 minutes', '20 minutes', '24 minutes'], 'C'),
        qMCQ(2, 'A positive integer $n$ leaves a remainder of 4 when divided by 7. What is the remainder when $3n^2+2n$ is divided by 7?', ['0', '2', '4', '5'], 'A'),
        qMCQ(3, 'The average of six experimental readings is 24. If one reading of 34 is removed, what is the average of the remaining five readings?', ['20', '21', '24', '22'], 'D'),
        qMCQ(4, 'Two fair six-sided dice are rolled simultaneously. What is the probability that the sum of the numbers appearing on them is 9?', ['$\\dfrac{1}{6}$', '$\\dfrac{1}{9}$', '$\\dfrac{1}{12}$', '$\\dfrac{1}{8}$'], 'B'),
        qMCQ(5, 'A circle is inscribed inside a square of side 12 cm. What is the area of the region inside the square but outside the circle?', ['$(144-12\\pi)\\\\,\\text{cm}^2$', '$(144-144\\pi)\\\\,\\text{cm}^2$', '$(144-36\\pi)\\\\,\\text{cm}^2$', '$(72-36\\pi)\\\\,\\text{cm}^2$'], 'C'),
        qMCQ(6, 'A train travels 180 km at a constant speed of 60 km/h and returns along the same route at a constant speed of 90 km/h. What is its average speed for the entire journey?', ['72 km/h', '75 km/h', '78 km/h', '80 km/h'], 'A'),
        qMCQ(7, 'Find the next number in the following sequence:\n\n$ 3,\\\\;8,\\\\;15,\\\\;24,\\\\;35,\\\\;? $', ['46', '49', '50', '48'], 'D'),
        qMCQ(8, 'A box contains five red balls and three blue balls. Two balls are selected randomly without replacement. What is the probability that both balls are blue?', ['$\\dfrac{9}{64}$', '$\\dfrac{3}{28}$', '$\\dfrac{3}{8}$', '$\\dfrac{1}{7}$'], 'B'),
        qMCQ(9, 'The price of a scientific instrument is initially increased by 25% and subsequently decreased by 20%. What is the net percentage change in its original price?', ['5% increase', '5% decrease', '0%', '10% increase'], 'C'),
        qMCQ(10, 'Among 50 students, 28 study Chemistry, 24 study Mathematics and 12 study both subjects. How many students study neither of these subjects?', ['10', '6', '8', '12'], 'A'),
        qMCQ(11, 'A solid cube is painted on all six faces and then divided into 64 identical smaller cubes. How many smaller cubes have exactly two painted faces?', ['8', '16', '32', '24'], 'D'),
        qMCQ(12, 'Three workers can complete a particular task in 16 days. Assuming that all workers have equal efficiency, how many days will eight workers take to complete the same task?', ['8 days', '6 days', '9 days', '12 days'], 'B'),
        qMCQ(13, 'What is the smaller angle between the hour hand and the minute hand of an analogue clock at 4:20?', ['$10^\\circ$', '$15^\\circ$', '$20^\\circ$', '$30^\\circ$'], 'A'),
        qMCQ(14, 'Three positive integers are in the ratio $2:3:5$. Their sum is 120. What is the difference between the largest and the smallest integer?', ['24', '48', '36', '60'], 'C'),
        qMCQ(15, 'A researcher investigates the effect of temperature on the electrical resistance of a metallic wire. The material and dimensions of the wire are kept approximately constant. What is the independent variable in this experiment?', ['Electrical resistance', 'Length of the wire', 'Material of the wire', 'Temperature'], 'D'),
        qMCQ(16, 'A vertical rod of height 2 m casts a shadow of length 3 m. At the same time, a vertical tower casts a shadow of length 21 m on the same horizontal ground. What is the height of the tower?', ['12 m', '14 m', '18 m', '31.5 m'], 'B'),
        qMCQ(17, 'How many distinct three-digit even numbers can be formed using the digits 1, 2, 3 and 4 without repeating any digit?', ['12', '18', '24', '8'], 'A'),
        qMCQ(18, 'The arithmetic mean of the following six observations is 9:\n\n$ 2,\\\\;5,\\\\;7,\\\\;11,\\\\;16,\\\\;x $\n\nWhat is the value of $x$?', ['11', '12', '13', '14'], 'C'),
        qMCQ(19, 'A bacterial population doubles every 30 minutes. If the initial population contains 250 bacteria, what will be the population after 3 hours, assuming unlimited resources?', ['8,000', '12,000', '32,000', '16,000'], 'D'),
        qMCQ(20, 'Consider the following statements:\n\n- All members of group X are members of group Y.\n- No member of group Y is a member of group Z.\n\nWhich of the following conclusions is necessarily true?', ['All members of group Z belong to group X.', 'No member of group X belongs to group Z.', 'All members of group Y belong to group X.', 'Some members of group X belong to group Z.'], 'B')
      ]
    },
    'csir-net-ga-dec-2026__test-02': {
      title: 'CSIR-NET General Aptitude – Test Series 2',
      durationMinutes: 30,
      totalMarks: 40,
      questions: [
        qMCQ(1, 'A rectangular garden of dimensions 12 m × 18 m is surrounded by a uniform pathway on its outside. If the combined area of the garden and pathway is $352\\\\,\\text{m}^2$, what is the width of the pathway?', ['1 m', '2 m', '3 m', '4 m'], 'B'),
        qMCQ(2, 'A laboratory contains 48 specimens belonging to three categories $A$, $B$ and $C$. Each specimen of category $A$ requires three slides, each specimen of category $B$ requires two slides, and specimens of category $C$ require no slides.\n\nIf 104 slides are required in total and the number of specimens in category $B$ is twice that in category $C$, how many specimens belong to category $C$?', ['6', '12', '10', '8'], 'D'),
        qMCQ(3, 'What is the value of the following expression?\n\n$ \\begin{aligned} S={}&1(2)-2(3)+3(4)-4(5)+\\cdots\\\\\\ &+9(10)-10(11) \\end{aligned} $', ['$-60$', '$-55$', '60', '$-110$'], 'A'),
        qMCQ(4, 'The curves represented by the equations\n\n$ y=x^2-5x+6 $\n\nand\n\n$ y=2x-4 $\n\nintersect at two distinct points. What is the distance between these points?', ['$3\\sqrt{2}$', '$5\\sqrt{3}$', '$3\\sqrt{5}$', '$6\\sqrt{2}$'], 'C'),
        qMCQ(5, 'An object is placed 120 cm in front of a pinhole camera. The distance between the pinhole and the screen is 15 cm. If the height of the image formed on the screen is 3 cm, what is the height of the object?', ['18 cm', '24 cm', '30 cm', '36 cm'], 'B'),
        qMCQ(6, 'Let $ABC$ represent a three-digit number and $CBA$ represent the number obtained by reversing its digits. Assume $A$ and $C$ are nonzero.\n\nIf\n\n$ D=ABC-CBA, $\n\nwhich of the following numbers always divides $D$?', ['37', '7', '101', '99'], 'D'),
        qMCQ(7, 'Consider the following set of observations:\n\n$ 3,\\\\;5,\\\\;5,\\\\;6,\\\\;8,\\\\;10,\\\\;40 $\n\nIf the largest observation is removed, which of the following statements is true?', ['Both the mean and median increase.', 'The mode increases and the median remains unchanged.', 'The mean and median decrease, but the mode remains unchanged.', 'The mean remains unchanged and the mode decreases.'], 'C'),
        qMCQ(8, 'Two circular wheels of radii 30 cm and 50 cm roll without slipping along a straight road. Each wheel covers a distance of $30\\pi$ metres.\n\nWhat is the difference between the numbers of complete revolutions made by the two wheels?', ['20', '15', '25', '30'], 'A'),
        qMCQ(9, 'An examination consists of 50 questions carrying two marks each, with no negative marking. After evaluation, five questions are cancelled, and the marks obtained in the remaining 45 questions are rescaled to 100.\n\nStudent $A$ originally scored 76 marks and had answered four of the cancelled questions correctly. Student $B$ originally scored 70 marks and had answered one of the cancelled questions correctly.\n\nWhich of the following statements is true after rescaling?', ['Student $A$ scores more than student $B$.', 'Both students obtain the same marks.', 'Student $B$ scores five marks more than student $A$.', 'Both students retain their original marks.'], 'B'),
        qMCQ(10, 'A researcher walks 18 km towards north, turns right and walks 12 km. He then turns right and walks 10 km. Finally, he turns right and walks 6 km.\n\nWhat is his final position relative to the starting point?', ['14 km towards north-east', '10 km towards south-east', '8 km towards north', '10 km towards north-east'], 'D'),
        qMCQ(11, 'In a particular coding system, the word ‘LAMP’ is written as ‘QNBM’ by reversing the order of its letters and replacing each letter with the next letter in the English alphabet.\n\nHow will the word ‘WATER’ be written in the same coding system?', ['SFUTX', 'XBUFS', 'SFUBX', 'RETAW'], 'C'),
        qMCQ(12, 'A particle executes simple harmonic motion with amplitude $A$. If the particle is observed at a randomly chosen instant during one complete period, what is the probability that its displacement $x$ satisfies the condition\n\n$ |x|>\\frac{A}{2}? $', ['$\\dfrac{2}{3}$', '$\\dfrac{1}{3}$', '$\\dfrac{1}{2}$', '$\\dfrac{3}{4}$'], 'A'),
        qMCQ(13, 'Two squares meet at a common vertex without overlapping. How many equilateral triangles must be placed around the same vertex to completely fill the remaining angular space without any gaps or overlaps?', ['2', '4', '3', '6'], 'C'),
        qMCQ(14, 'Five observations of two variables $x$ and $y$ satisfy the exact relationship\n\n$ y=7-3x, $\n\nwhere the observed values of $x$ are\n\n$ 1,\\\\;2,\\\\;3,\\\\;4,\\\\;5. $\n\nWhat is the Pearson correlation coefficient between $x$ and $y$?', ['$+1$', '$-1$', '$0$', '$-0.5$'], 'B'),
        qMCQ(15, 'Two solutions $X$ and $Y$ contain three chemical ingredients $A$, $B$ and $C$ in the following proportions, respectively:\n\n$ X=2:3:5 $\n\n$ Y=5:4:1 $\n\nIn what ratio should solutions $X$ and $Y$ be mixed so that the resultant mixture contains equal quantities of ingredients $A$ and $C$?', ['$3:4$', '$2:3$', '$5:2$', '$4:3$'], 'D'),
        qMCQ(16, 'Find the missing term in the following alphanumeric sequence:\n\n$ AB2,\\\\;DE6,\\\\;GH12,\\\\;JK20,\\\\;? $', ['MN30', 'LM30', 'MN28', 'OP32'], 'A'),
        qMCQ(17, 'In a triangle $ABC$,\n\n$ AB=7\\\\,\\text{cm}, $\n\n$ AC=9\\\\,\\text{cm}, $\n\nand\n\n$ BC=8\\\\,\\text{cm}. $\n\nIf $M$ is the midpoint of $BC$, what is the length of the median $AM$?', ['6 cm', '8 cm', '7 cm', '9 cm'], 'C'),
        qMCQ(18, 'A rectangular sheet is divided into four smaller rectangles by one horizontal and one vertical straight cut.\n\nThe areas of the upper-left, upper-right and lower-left rectangles are $8\\\\,\\text{cm}^2$, $12\\\\,\\text{cm}^2$ and $18\\\\,\\text{cm}^2$, respectively.\n\nWhat is the total area of the original rectangular sheet?', ['$54\\\\,\\text{cm}^2$', '$65\\\\,\\text{cm}^2$', '$72\\\\,\\text{cm}^2$', '$60\\\\,\\text{cm}^2$'], 'B'),
        qMCQ(19, 'Among 100 students, 60 students study Mathematics and 55 students study Physics. If 20 students study neither Mathematics nor Physics, how many students study exactly one of these two subjects?', ['35', '40', '55', '45'], 'D'),
        qMCQ(20, 'A person of mass $m$ stands on a weighing machine inside an elevator. The elevator is moving vertically downwards, but its speed is decreasing with a constant acceleration of magnitude $a$, where $0<a<g$.\n\nWhat is the reading of the weighing machine expressed in units of force?', ['$m(g+a)$', '$m(g-a)$', '$mg$', '$ma$'], 'A')
      ]
    },
    'csir-net-ga-dec-2026__test-03': {
      title: 'CSIR-NET General Aptitude – Test Series 3',
      durationMinutes: 30,
      totalMarks: 40,
      questions: [
        qMCQ(1, 'A rectangular photograph frame has outer dimensions of 32 cm × 24 cm. The frame has a uniform border on all four sides. If the area of the border is equal to the area of the photograph inside it, what is the width of the border?', ['3 cm', '6 cm', '4 cm', '5 cm'], 'C'),
        qMCQ(2, 'A scientific exhibition is attended by 60 individuals consisting of students, faculty members and guests. The entry fees for students, faculty members and guests are ₹40, ₹70 and ₹100, respectively.\n\nThe number of faculty members is twice the number of guests. If the total amount collected is ₹3,360, how many students attended the exhibition?', ['36', '32', '40', '24'], 'A'),
        qMCQ(3, 'What is the exact value of the following series?\n\n$ S=\\frac{1}{1\\times3}+\\frac{1}{3\\times5} +\\frac{1}{5\\times7}+\\cdots+\\frac{1}{19\\times21} $', ['$\\dfrac{20}{21}$', '$\\dfrac{9}{19}$', '$\\dfrac{11}{21}$', '$\\dfrac{10}{21}$'], 'D'),
        qMCQ(4, 'A horizontal straight line $y=k$ intersects the parabola\n\n$ y=x^2-4x+1 $\n\nat two distinct points separated by a distance of 6 units.\n\nWhat is the value of $k$?', ['5', '6', '9', '12'], 'B'),
        qMCQ(5, 'An object placed in front of a pinhole camera produces an image of height 4 cm. When the object is moved 30 cm towards the pinhole, the image height increases to 6 cm.\n\nAssuming that the distance between the pinhole and the screen remains unchanged, what was the initial distance of the object from the pinhole?', ['60 cm', '75 cm', '90 cm', '120 cm'], 'C'),
        qMCQ(6, 'Consider all four-digit numbers of the form $ABAB$, where $A$ and $B$ are decimal digits and $A\\neq0$.\n\nHow many such numbers are divisible by 9 but not divisible by 10?', ['9', '8', '10', '18'], 'A'),
        qMCQ(7, 'The arithmetic mean of the following seven observations is 8:\n\n$ 2,\\\\;4,\\\\;4,\\\\;7,\\\\;10,\\\\;14,\\\\;x $\n\nAfter determining $x$, what is the median of the complete data set?', ['4', '8', '10', '7'], 'D'),
        qMCQ(8, 'Two runners run along concentric circular tracks of radii 30 m and 36 m, respectively. Their speeds are 6 m/s and 7.2 m/s, respectively.\n\nBy how much does the distance covered by the outer-track runner exceed that covered by the inner-track runner when each has completed exactly three revolutions?', ['$18\\pi\\\\,\\text{m}$', '$36\\pi\\\\,\\text{m}$', '$24\\pi\\\\,\\text{m}$', '$72\\pi\\\\,\\text{m}$'], 'B'),
        qMCQ(9, 'An examination consists of 20 MCQs. Each correct answer carries 2 marks, and each incorrect answer carries a penalty of 0.5 marks.\n\nA student initially scores 24 marks. Subsequently, the official answer key is revised for three questions attempted by the student. Two previously incorrect answers become correct, while one previously correct answer becomes incorrect.\n\nWhat is the revised score of the student?', ['25.5 marks', '28 marks', '26.5 marks', '27 marks'], 'C'),
        qMCQ(10, 'A person walks 5 km towards east, 12 km towards north, 9 km towards west and finally 9 km towards south.\n\nWhich of the following displacements will take the person directly back to the starting point?', ['4 km east and 3 km south', '4 km west and 3 km north', '3 km east and 4 km south', '3 km west and 4 km north'], 'A'),
        qMCQ(11, 'In a coding system, the letters occupying odd-numbered positions in a word are replaced by their succeeding letters, while those occupying even-numbered positions are replaced by their preceding letters in the English alphabet. The letter preceding A is taken as Z.\n\nFor example,\n\n$ \\text{CAMP}\\longrightarrow\\text{DZNO} $\n\nHow will the word ‘SCIENCE’ be encoded?', ['TBJEOBF', 'RBHDMDB', 'TDJFOBF', 'TBJDOBF'], 'D'),
        qMCQ(12, 'A particle performs simple harmonic motion according to\n\n$ x=A\\cos(\\omega t). $\n\nDuring one complete period, let $t_1$ be the total time spent in the region\n\n$ 0<x<\\frac{A}{2} $\n\nand $t_2$ be the total time spent in the region\n\n$ \\frac{A}{2}<x<A. $\n\nWhat is the ratio $t_1:t_2$?', ['$1:1$', '$1:2$', '$2:1$', '$1:3$'], 'B'),
        qMCQ(13, 'Two regular dodecagons, each having 12 sides, meet at a common vertex without overlapping.\n\nExactly one additional regular polygon is required to fill the remaining angular space around the common vertex without gaps or overlaps.\n\nHow many sides does this additional regular polygon have?', ['4', '6', '3', '5'], 'C'),
        qMCQ(14, 'The Pearson correlation coefficient between two variables $X$ and $Y$ is $-0.72$.\n\nTwo new variables are defined as\n\n$ U=2X-5 $\n\nand\n\n$ V=8-3Y. $\n\nWhat is the Pearson correlation coefficient between $U$ and $V$?', ['$+0.72$', '$-0.72$', '$+0.36$', '$-0.36$'], 'A'),
        qMCQ(15, 'Two chemical mixtures $P$ and $Q$ contain ingredients $A$, $B$ and $C$ in the following mass proportions:\n\n$ P=1:2:3 $\n\n$ Q=4:3:1. $\n\nIn what mass ratio should mixtures $P$ and $Q$ be combined so that the resulting mixture contains equal masses of ingredients $A$ and $C$?', ['$8:9$', '$3:4$', '$4:3$', '$9:8$'], 'D'),
        qMCQ(16, 'Find the missing term in the following alphanumeric sequence:\n\n$ 2A,\\\\;5C,\\\\;10F,\\\\;17J,\\\\;26O,\\\\;? $', ['36T', '37U', '38V', '37T'], 'B'),
        qMCQ(17, 'The sides of a triangle $ABC$ are\n\n$ AB=13\\\\,\\text{cm}, $\n\n$ AC=15\\\\,\\text{cm}, $\n\n$ BC=14\\\\,\\text{cm}. $\n\nIf $G$ is the centroid of the triangle, what is the distance $AG$?', ['$\\displaystyle \\frac{2\\sqrt{37}}{3}\\\\,\\text{cm}$', '$\\displaystyle 2\\sqrt{37}\\\\,\\text{cm}$', '$\\displaystyle \\frac{4\\sqrt{37}}{3}\\\\,\\text{cm}$', '$\\displaystyle \\frac{5\\sqrt{37}}{3}\\\\,\\text{cm}$'], 'C'),
        qMCQ(18, 'A rectangular sheet is divided into four smaller rectangles by one horizontal and one vertical cut.\n\nThe areas of the upper-left and lower-right rectangles are $9\\\\,\\text{cm}^2$ and $16\\\\,\\text{cm}^2$, respectively. The area of the upper-right rectangle is four times the area of the lower-left rectangle.\n\nWhat is the total area of the original rectangular sheet?', ['$55\\\\,\\text{cm}^2$', '$49\\\\,\\text{cm}^2$', '$64\\\\,\\text{cm}^2$', '$60\\\\,\\text{cm}^2$'], 'A'),
        qMCQ(19, 'In a group of 100 students:\n\n- 60 study Physics.\n- 50 study Mathematics.\n- 40 study Chemistry.\n- 30 study both Physics and Mathematics.\n- 20 study both Physics and Chemistry.\n- 15 study both Mathematics and Chemistry.\n- 10 study all three subjects.\n\nThe numbers studying both subjects include those studying all three subjects.\n\nHow many students study exactly one of the three subjects?', ['40', '45', '55', '50'], 'D'),
        qMCQ(20, 'A small boat floating in a water tank carries a solid metal block whose density is greater than that of water.\n\nThe metal block is removed from the boat and carefully placed into the water, where it sinks completely and rests at the bottom of the tank. No water is lost during this process.\n\nWhat happens to the water level in the tank?', ['The water level increases.', 'The water level decreases.', 'The water level remains unchanged.', 'The water level initially decreases and then returns to its original position.'], 'B')
      ]
    },
    'csir-net-ga-dec-2026__test-04': {
      title: 'CSIR-NET General Aptitude – Test Series 4',
      durationMinutes: 30,
      totalMarks: 40,
      questions: [
        qMCQ(1, 'The length of a rectangular garden is three times its breadth. A pathway of uniform width is constructed around the outside of the garden, increasing its outer perimeter by 25%.\n\nBy what percentage has the total enclosed area increased?', ['50%', '62.5%', '56.25%', '75%'], 'D'),
        qMCQ(2, 'Among 50 students, 30 study Mathematics and 28 study Physics. At least 10 students study neither Mathematics nor Physics.\n\nWhat is the maximum possible number of students studying exactly one of these two subjects?', ['22', '18', '28', '32'], 'A'),
        qMCQ(3, 'Two machines $P$ and $Q$ produce three and seven components per minute, respectively.\n\nThe sum of their individual operating times is 26 minutes, during which they produce a total of 130 components.\n\nFor how many minutes was machine $Q$ operated?', ['10 minutes', '12 minutes', '13 minutes', '16 minutes'], 'C'),
        qMCQ(4, 'The digits of a three-digit number are in arithmetic progression, and their sum is 15. When the order of its digits is reversed, the resulting number exceeds the original number by 396.\n\nWhat is the original number?', ['246', '357', '468', '753'], 'B'),
        qMCQ(5, 'Evaluate the following expression:\n\n$ S=\\sum_{n=1}^{20}n^2-4\\sum_{n=1}^{10}n^2. $', ['1,210', '1,540', '1,100', '1,330'], 'D'),
        qMCQ(6, 'The straight line\n\n$ y=mx+2 $\n\ntouches the parabola\n\n$ y=x^2-2x+3 $\n\nat exactly one point for two distinct real values of $m$.\n\nWhat is the sum of these two values of $m$?', ['$-4$', '$-2$', '$0$', '$4$'], 'A'),
        qMCQ(7, 'The arithmetic mean of 25 experimental observations is 18. It is subsequently discovered that a measurement of 24 was incorrectly recorded as 42.\n\nWhat is the corrected arithmetic mean?', ['17.52', '18.72', '17.28', '17.82'], 'C'),
        qMCQ(8, 'In a particular coding system, each letter of the English alphabet is replaced by the letter occupying the corresponding position from the opposite end of the alphabet.\n\nFor example,\n\n$ \\text{MATH}\\longrightarrow\\text{NZGS}. $\n\nHow will the word ‘LOGIC’ be written in this coding system?', ['PMUSY', 'OLTRX', 'OLTSX', 'NKSQW'], 'B'),
        qMCQ(9, 'Two runners start simultaneously from the same point on a circular track of circumference 360 m and run in opposite directions with constant speeds of 6 m/s and 4 m/s.\n\nWhen they meet for the second time after starting, how far along the faster runner\'s direction from the starting point is their meeting position?', ['72 m', '108 m', '144 m', '216 m'], 'A'),
        qMCQ(10, 'An examination consists of 20 multiple-choice questions. Each correct answer carries 2 marks, while each incorrect answer carries a penalty of 0.5 marks.\n\nA student attempts 17 questions and obtains a score of 24 marks.\n\nHow many questions were answered correctly?', ['11', '12', '14', '13'], 'D'),
        qMCQ(11, 'A person walks 10 km towards north and then travels $6\\sqrt{2}$ km in a direction making an angle of $45^\\circ$ east of north.\n\nHe subsequently walks 6 km towards west and finally 4 km towards south.\n\nWhat is his final position relative to the starting point?', ['10 km towards north', '12 km towards north', '14 km towards north', '6 km towards east'], 'B'),
        qMCQ(12, 'Two ideal simple pendulums $P$ and $Q$ have lengths $L$ and $4L$, respectively. Both are simultaneously released from their respective rightmost extreme positions, with small angular amplitudes.\n\nWhen pendulum $P$ completes exactly three oscillations, what are the positions of the two pendulums?', ['Both are at their rightmost extreme positions.', 'Both are at their leftmost extreme positions.', '$P$ is at its rightmost extreme position, and $Q$ is at its leftmost extreme position.', '$P$ is at its mean position, and $Q$ is at its rightmost extreme position.'], 'C'),
        qMCQ(13, 'The exterior angle of a regular polygon is $24^\\circ$.\n\nHow many distinct diagonals can be drawn by connecting non-adjacent vertices of this polygon?', ['105', '75', '120', '90'], 'D'),
        qMCQ(14, 'A researcher obtains five observations of a variable $x$:\n\n$ x=-2,\\\\;-1,\\\\;0,\\\\;1,\\\\;2. $\n\nThe corresponding observations of another variable $y$ are obtained using the relationship\n\n$ y=x^2. $\n\nWhat is the Pearson correlation coefficient between $x$ and $y$?', ['0', '1', '$-1$', '0.5'], 'A'),
        qMCQ(15, 'A container holds 60 litres of a homogeneous liquid mixture containing substances $A$ and $B$ in the ratio $3:2$ by volume.\n\nFifteen litres of the mixture are removed and replaced with 15 litres of pure substance $B$. After thorough mixing, this process is performed once again.\n\nAssuming additive liquid volumes, what is the final ratio of $A$ to $B$?', ['$3:7$', '$9:16$', '$27:53$', '$27:40$'], 'C'),
        qMCQ(16, 'Find the next two terms in the following sequence:\n\n$ 3,\\\\;20,\\\\;6,\\\\;17,\\\\;12,\\\\;14,\\\\;24,\\\\;11,\\\\;?,\\\\;? $', ['36, 8', '48, 8', '48, 9', '36, 10'], 'B'),
        qMCQ(17, 'A right-angled triangle has perpendicular sides of lengths 12 cm and 16 cm.\n\nA circle is inscribed inside the triangle such that it touches all three sides.\n\nWhat is the circumference of the inscribed circle?', ['$4\\pi\\\\,\\text{cm}$', '$6\\pi\\\\,\\text{cm}$', '$10\\pi\\\\,\\text{cm}$', '$8\\pi\\\\,\\text{cm}$'], 'D'),
        qMCQ(18, 'A rectangular sheet of area $120\\\\,\\text{cm}^2$ is divided into four smaller rectangles by one horizontal and one vertical straight cut.\n\nThe widths of the left and right portions are in the ratio $1:2$, while the heights of the upper and lower portions are in the ratio $3:1$.\n\nWhat is the difference between the areas of the upper-right and lower-left rectangles?', ['$50\\\\,\\text{cm}^2$', '$40\\\\,\\text{cm}^2$', '$60\\\\,\\text{cm}^2$', '$30\\\\,\\text{cm}^2$'], 'A'),
        qMCQ(19, 'Consider all positive integers from 1 to 120, including 120.\n\nHow many of these integers are divisible by either 4 or 6, but not divisible by both?', ['40', '20', '30', '50'], 'C'),
        qMCQ(20, 'A completely closed container containing air and a small insect is placed on a weighing machine. Initially, the insect rests on the bottom of the container. Subsequently, the insect starts flying and hovers steadily inside the container without touching its walls.\n\nAfter the airflow has reached a steady average state, what happens to the average reading of the weighing machine?', ['It decreases by the weight of the insect.', 'It remains unchanged.', 'It increases by the weight of the insect.', 'It becomes equal to the weight of the empty container.'], 'B')
      ]
    },
    'csir-net-ga-dec-2026__test-05': {
      title: 'CSIR-NET General Aptitude – Test Series 5',
      durationMinutes: 30,
      totalMarks: 40,
      questions: [
        qMCQ(1, 'In a continuously operating factory, every product passes through three consecutive processing stages. No product is rejected during processing.\n\nAt a steady rate of production, there are 10 products in the first stage, 20 in the second stage and 30 in the third stage.\n\nIn which stage does a product spend the longest average time?', ['First stage', 'Third stage', 'Second stage', 'Equal time in all stages'], 'B'),
        qMCQ(2, 'A box contains balls of four different colours, with 10 balls of each colour. What is the minimum number of balls that must be selected blindly to guarantee that at least two balls have the same colour?', ['4', '6', '8', '5'], 'D'),
        qMCQ(3, 'A student randomly guesses the answers to two independent multiple-choice questions. The first question has three options, while the second question has five options. Each question has exactly one correct answer.\n\nWhat is the probability of answering at least one question correctly?', ['$\\dfrac{7}{15}$', '$\\dfrac{1}{15}$', '$\\dfrac{8}{15}$', '$\\dfrac{2}{5}$'], 'A'),
        qMCQ(4, 'The average of eight experimental observations is 15, and the average of another twelve observations is 20.\n\nWhat is the arithmetic mean of all twenty observations combined?', ['17', '17.5', '18', '19'], 'C'),
        qMCQ(5, 'In an election between candidates $P$ and $Q$, twenty voters rank both candidates according to their preferences.\n\nCandidate $P$ receives 12 first-preference votes and 8 second-preference votes. Candidate $Q$ receives 8 first-preference votes and 12 second-preference votes.\n\nIf a first-preference vote carries 3 points and a second-preference vote carries 1 point, by how many points does candidate $P$ exceed candidate $Q$?', ['4', '8', '12', '16'], 'B'),
        qMCQ(6, 'A wooden object of mass 120 g floats freely on the surface of water. The density of water is $1\\\\,\\text{g/cm}^3$.\n\nWhat is the volume of water displaced by the wooden object?', ['$60\\\\,\\text{cm}^3$', '$100\\\\,\\text{cm}^3$', '$240\\\\,\\text{cm}^3$', '$120\\\\,\\text{cm}^3$'], 'D'),
        qMCQ(7, 'When the digit 2 is placed to the left of a certain two-digit number, the resulting three-digit number is 63 greater than the number obtained by placing the digit 2 to its right.\n\nWhat is the original two-digit number?', ['15', '18', '21', '24'], 'A'),
        qMCQ(8, 'A library is located 6 km east of a school. A hospital is located 8 km south of the library.\n\nWhat is the shortest distance between the school and the hospital?', ['8 km', '12 km', '10 km', '14 km'], 'C'),
        qMCQ(9, 'A solid cube is divided into 27 identical smaller cubes.\n\nWhat is the ratio of the total surface area of all the smaller cubes to the surface area of the original cube?', ['$3:1$', '$9:1$', '$27:1$', '$1:3$'], 'A'),
        qMCQ(10, 'A mathematical function is expressed as\n\n$ y=3e^{kx}, $\n\nwhere $k$ is a constant.\n\nIf $y=6$ when $x=1$, what is the value of $y$ when $x=2$?', ['9', '18', '24', '12'], 'D'),
        qMCQ(11, 'If today is Monday, what day of the week will it be exactly 45 days later?', ['Wednesday', 'Thursday', 'Friday', 'Saturday'], 'B'),
        qMCQ(12, 'Three students participate in different recreational activities:\n\n- Student $P$ participates in reading and swimming.\n- Student $Q$ participates in swimming and chess.\n- Student $R$ participates in reading, swimming and running.\n\nWhich activity is performed by exactly two students?', ['Swimming', 'Chess', 'Reading', 'Running'], 'C'),
        qMCQ(13, 'Five identical unit squares are arranged side by side in a single straight row, sharing complete edges with their adjacent squares.\n\nHow many distinct non-square rectangles can be formed using the boundaries of these squares?', ['10', '15', '8', '12'], 'A'),
        qMCQ(14, 'Two points $P$ and $Q$ are located at distances of 2 cm and 5 cm, respectively, from the centre of a uniformly rotating rigid circular disc.\n\nWhat is the ratio of the linear speeds of points $P$ and $Q$?', ['$1:1$', '$5:2$', '$4:25$', '$2:5$'], 'D'),
        qMCQ(15, 'Five participants $P$, $Q$, $R$, $S$ and $T$ finish a race without any ties.\n\nThe following information is available:\n\n- $P$ finishes ahead of $Q$.\n- $R$ finishes immediately behind $Q$.\n- $S$ finishes ahead of $P$.\n- $T$ finishes behind $R$.\n\nWho finishes in third place?', ['$P$', '$Q$', '$R$', '$S$'], 'B'),
        qMCQ(16, 'Two cyclists $A$ and $B$ cover distances in the ratio $3:2$. The corresponding times taken by them are in the ratio $2:3$.\n\nWhat is the ratio of their average speeds?', ['$3:2$', '$4:9$', '$9:4$', '$1:1$'], 'C'),
        qMCQ(17, 'A collection of books in a library consists of Physics, Mathematics and Chemistry books only.\n\nOne-third of the books are Physics books, one-fourth are Mathematics books, and the remaining 25 books are Chemistry books.\n\nWhat is the total number of books in the collection?', ['60', '48', '72', '84'], 'A'),
        qMCQ(18, 'Which of the following mathematical expressions has the smallest numerical value?', ['$\\sqrt{4!}$', '$\\sqrt[3]{5!}$', '$\\dfrac{4!}{3!}$', '$\\dfrac{3!}{2!}$'], 'D'),
        qMCQ(19, 'Which of the following pairs of digits cannot occur as the last two digits of a perfect square of an integer?', ['21', '18', '44', '76'], 'B'),
        qMCQ(20, 'Two agricultural farms produce rice using different amounts of water.\n\nFarm $A$ produces 40 kg of rice per 1,000 litres of water, whereas farm $B$ produces 25 kg of rice per 1,000 litres of water.\n\nWhat is the ratio of the amount of water required by farm $B$ to that required by farm $A$ to produce the same quantity of rice?', ['$5:8$', '$3:2$', '$8:5$', '$1:1$'], 'C')
      ]
    }
  };
})(window);
