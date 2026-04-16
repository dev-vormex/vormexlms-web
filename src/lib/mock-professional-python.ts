export type TopicStatus = "completed" | "current" | "next" | "locked";

export type TopicSectionKind =
  | "class"
  | "slides"
  | "reading"
  | "quiz-a"
  | "quiz-b"
  | "mcq"
  | "coding"
  | "daily-quiz";

export type TopicSectionState = "completed" | "available" | "locked";

export interface QuizQuestion {
  explanation: string;
  options: string[];
  prompt: string;
  correctIndex: number;
}

export interface TopicSectionItem {
  id: string;
  kind: TopicSectionKind;
  label: string;
  state: TopicSectionState;
}

export interface TopicSlide {
  body: string;
  bullets: string[];
  title: string;
}

export interface ReadingBlock {
  codeExample?: string;
  heading: string;
  bullets: string[];
  paragraphs: string[];
}

export interface TopicLessonContent {
  aiTutorPrompts: string[];
  codingPractice: {
    expectedOutput: string;
    hints: string[];
    prompt: string;
    starterCode: string;
  };
  notesTemplate: string;
  quizzes: {
    classroomA: QuizQuestion[];
    classroomB: QuizQuestion[];
    dailyQuiz?: QuizQuestion[];
    mcqPractice: QuizQuestion[];
  };
  readingBlocks: ReadingBlock[];
  slides: TopicSlide[];
  video: {
    durationLabel: string;
    posterLabel: string;
    title: string;
    url: string;
  };
}

export interface MockTopic {
  durationLabel: string;
  id: string;
  summary: string;
  sections: TopicSectionItem[];
  status: TopicStatus;
  title: string;
  lesson: TopicLessonContent;
}

export interface CheatSheet {
  id: string;
  summary: string;
  title: string;
}

export interface MockModule {
  cheatSheets: CheatSheet[];
  estimatedHoursLabel: string;
  id: string;
  progressPercent: number;
  subtitle: string;
  tags: string[];
  title: string;
  topics: MockTopic[];
}

export interface MockCycle {
  dateLabel: string;
  durationLabel: string;
  id: string;
  modules: MockModule[];
  title: string;
}

export interface MockProfessionalPythonCourse {
  currentTopicId: string;
  id: string;
  nextTopicId: string;
  overview: string;
  slug: string;
  title: string;
  totalHoursLabel: string;
  cycles: MockCycle[];
}

type TopicBlueprint = {
  codeTask: string;
  durationLabel?: string;
  expectedOutput: string;
  notesLine: string;
  slides: string[];
  status: TopicStatus;
  summary: string;
  takeawayA: string;
  takeawayB: string;
  title: string;
};

type ModuleBlueprint = {
  cheatSheets: CheatSheet[];
  estimatedHoursLabel: string;
  id: string;
  progressPercent: number;
  subtitle: string;
  tags: string[];
  title: string;
  topics: TopicBlueprint[];
};

function createQuizSet(title: string, takeawayA: string, takeawayB: string) {
  const conceptLabel = title.toLowerCase();

  return {
    classroomA: [
      {
        prompt: `Which statement best describes the main idea in ${title}?`,
        options: [
          takeawayA,
          "Python ignores structure as long as the output is correct.",
          "Only advanced projects need this concept.",
          "This concept matters only when using databases.",
        ],
        correctIndex: 0,
        explanation: `${title} starts with a simple mental model: ${takeawayA.toLowerCase()}.`,
      },
      {
        prompt: `What should a beginner focus on first while learning ${conceptLabel}?`,
        options: [
          "Memorizing every library available in Python",
          takeawayB,
          "Skipping the basics and jumping into frameworks",
          "Avoiding practice until the theory is complete",
        ],
        correctIndex: 1,
        explanation: `${title} becomes easier when the learner understands ${takeawayB.toLowerCase()}.`,
      },
    ],
    classroomB: [
      {
        prompt: `Which approach is most useful when applying ${conceptLabel} in a real program?`,
        options: [
          "Write one giant block of code first",
          "Guess the result and avoid testing",
          "Break the problem into clear steps and verify each step",
          "Hide every mistake with a broad except block",
        ],
        correctIndex: 2,
        explanation: `Python work improves when learners break problems into small verified steps.`,
      },
      {
        prompt: `Why is ${conceptLabel} part of the Python journey?`,
        options: [
          "It helps learners build reliable programs incrementally",
          "It replaces all other Python concepts",
          "It is used only in frontend animation",
          "It removes the need for debugging",
        ],
        correctIndex: 0,
        explanation: `${title} matters because it supports clean and reliable problem solving.`,
      },
    ],
    mcqPractice: [
      {
        prompt: `Which answer matches the strongest takeaway from ${title}?`,
        options: [
          takeawayA,
          "Python syntax should be memorized without context",
          "Outputs matter more than understanding",
          "Only the final project matters",
        ],
        correctIndex: 0,
        explanation: takeawayA,
      },
      {
        prompt: `What is the next useful mental model after learning ${conceptLabel}?`,
        options: [
          "Avoid examples and rely on guessing",
          takeawayB,
          "Do not trace code execution",
          "Never refactor practice solutions",
        ],
        correctIndex: 1,
        explanation: takeawayB,
      },
      {
        prompt: `Which habit supports mastery of ${conceptLabel}?`,
        options: [
          "Small repeated practice with immediate feedback",
          "Skipping quizzes and coding practice",
          "Ignoring wrong answers",
          "Writing code without reading the prompt",
        ],
        correctIndex: 0,
        explanation: `The course is designed around reading, quizzes, and coding practice for exactly this reason.`,
      },
    ],
    dailyQuiz: [
      {
        prompt: `Daily check: after studying ${conceptLabel}, what should you do next?`,
        options: [
          "Apply the concept in one tiny coding problem",
          "Move on without practice",
          "Delete all your notes",
          "Stop using examples",
        ],
        correctIndex: 0,
        explanation: `Daily practice keeps the concept active and prepares the learner for the next topic.`,
      },
    ],
  };
}

function createSections(topicId: string, status: TopicStatus): TopicSectionItem[] {
  const unlocked = status !== "locked";
  const firstThreeCompleted = status === "completed" || status === "current";

  return [
    {
      id: `${topicId}-class`,
      kind: "class",
      label: "Class",
      state: firstThreeCompleted ? "completed" : unlocked ? "available" : "locked",
    },
    {
      id: `${topicId}-slides`,
      kind: "slides",
      label: "Slides",
      state: firstThreeCompleted ? "completed" : unlocked ? "available" : "locked",
    },
    {
      id: `${topicId}-reading`,
      kind: "reading",
      label: "Reading Material",
      state: firstThreeCompleted ? "completed" : unlocked ? "available" : "locked",
    },
    {
      id: `${topicId}-quiz-a`,
      kind: "quiz-a",
      label: "Classroom Quiz A",
      state: status === "completed" ? "completed" : unlocked ? "available" : "locked",
    },
    {
      id: `${topicId}-quiz-b`,
      kind: "quiz-b",
      label: "Classroom Quiz B",
      state: status === "completed" ? "completed" : unlocked ? "available" : "locked",
    },
    {
      id: `${topicId}-mcq`,
      kind: "mcq",
      label: "MCQ Practice",
      state: status === "completed" ? "completed" : unlocked ? "available" : "locked",
    },
    {
      id: `${topicId}-coding`,
      kind: "coding",
      label: "Coding Practice",
      state: status === "completed" ? "completed" : unlocked ? "available" : "locked",
    },
    {
      id: `${topicId}-daily-quiz`,
      kind: "daily-quiz",
      label: "Daily Quiz",
      state: status === "completed" ? "completed" : status === "current" ? "locked" : unlocked ? "available" : "locked",
    },
  ];
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createTopic(blueprint: TopicBlueprint): MockTopic {
  const topicId = slugify(blueprint.title);

  return {
    id: topicId,
    title: blueprint.title,
    summary: blueprint.summary,
    durationLabel: blueprint.durationLabel ?? "35 mins",
    status: blueprint.status,
    sections: createSections(topicId, blueprint.status),
    lesson: {
      video: {
        title: `${blueprint.title} Class`,
        url: "/landing-hero.mp4",
        durationLabel: blueprint.durationLabel ?? "35 mins",
        posterLabel: blueprint.title,
      },
      slides: blueprint.slides.map((slide, index) => ({
        title:
          index === 0
            ? `Why ${blueprint.title} matters`
            : index === 1
              ? `Core idea in ${blueprint.title}`
              : `${blueprint.title} in action`,
        body: slide,
        bullets:
          index === 0
            ? [blueprint.takeawayA, blueprint.takeawayB]
            : [slide, blueprint.summary],
      })),
      readingBlocks: [
        {
          heading: "What this topic is really teaching",
          paragraphs: [
            blueprint.summary,
            `${blueprint.title} is not just another syntax checkpoint. It trains the learner to reason about Python programs with more confidence and less guessing.`,
          ],
          bullets: [blueprint.takeawayA, blueprint.takeawayB],
        },
        {
          heading: "How to approach it professionally",
          paragraphs: [
            `The right way to study ${blueprint.title.toLowerCase()} is to first understand the rule, then trace a tiny example, and finally solve one focused problem without skipping intermediate thinking.`,
            "That sequence matches the course structure: class, slides, reading, quiz, MCQ, and coding practice.",
          ],
          bullets: [
            "Read the prompt before touching the keyboard.",
            "Trace variables and outputs step by step.",
            "Use short examples before solving the full challenge.",
          ],
          codeExample: `# ${blueprint.title}\nprint("Focus:", "${blueprint.takeawayA}")`,
        },
        {
          heading: "What to retain before moving on",
          paragraphs: [
            `If the learner can explain ${blueprint.title.toLowerCase()} in their own words and solve the coding task without copying, they are ready for the next topic.`,
          ],
          bullets: [
            blueprint.takeawayA,
            blueprint.takeawayB,
            blueprint.notesLine,
          ],
        },
      ],
      quizzes: createQuizSet(
        blueprint.title,
        blueprint.takeawayA,
        blueprint.takeawayB,
      ),
      codingPractice: {
        prompt: blueprint.codeTask,
        starterCode: `def solve():\n    # ${blueprint.title}\n    pass\n\n\nif __name__ == "__main__":\n    solve()`,
        expectedOutput: blueprint.expectedOutput,
        hints: [
          "Start with the smallest valid input case.",
          "Print intermediate values if you get stuck.",
          "Match the expected output exactly before moving on.",
        ],
      },
      aiTutorPrompts: [
        `Can you simplify ${blueprint.title} using one small example?`,
        `List the two main takeaways from ${blueprint.title}.`,
        `Give me one beginner mistake to avoid in ${blueprint.title}.`,
      ],
      notesTemplate: `Topic: ${blueprint.title}\n\nKey idea:\n- ${blueprint.notesLine}\n\nOne example I understood:\n-\n\nOne thing I need to practice more:\n-`,
    },
  };
}

function createModule(blueprint: ModuleBlueprint): MockModule {
  return {
    ...blueprint,
    topics: blueprint.topics.map(createTopic),
  };
}

const programmingFoundationsModule = createModule({
  id: "programming-foundations",
  title: "Programming Foundations",
  subtitle: "Purpose of the course",
  tags: ["PYTHON"],
  estimatedHoursLabel: "20 Hrs",
  progressPercent: 74,
  cheatSheets: [
    {
      id: "python-syntax-map",
      title: "Python Syntax Map",
      summary: "A compact reference for variables, conditionals, loops, functions, and collections.",
    },
    {
      id: "problem-solving-checklist",
      title: "Problem Solving Checklist",
      summary: "A repeatable checklist for reading prompts, tracing logic, and verifying output.",
    },
    {
      id: "oop-core-ideas",
      title: "OOP Core Ideas",
      summary: "Encapsulation, abstraction, inheritance, and method design in one quick sheet.",
    },
  ],
  topics: [
    {
      title: "Introduction to Python",
      summary: "Meet Python as a beginner-friendly language and understand what makes it powerful for real software work.",
      takeawayA: "Python is readable, structured, and designed for solving real problems clearly.",
      takeawayB: "A strong start in Python comes from understanding execution flow before memorizing syntax.",
      codeTask: "Write a program that prints your name, learning goal, and one reason you chose Python on separate lines.",
      expectedOutput: "A three-line self introduction",
      slides: [
        "Python is designed to be readable, which helps beginners move from idea to code quickly.",
        "The first milestone is not speed. It is understanding how a program reads instructions line by line.",
        "A good beginner focuses on consistency, not on collecting advanced libraries too early.",
      ],
      notesLine: "Python is a practical language for building confidence through readable code.",
      status: "completed",
    },
    {
      title: "Sequence of Instructions",
      summary: "Programs behave predictably because the computer follows instructions in order.",
      takeawayA: "Execution order defines what the computer knows at every step.",
      takeawayB: "Changing the order of instructions changes the state and the result.",
      codeTask: "Read a name and city from input, then print a welcome message in the exact order requested.",
      expectedOutput: "A welcome message that reflects the entered values in sequence",
      slides: [
        "The computer does not infer intention. It follows the order you provide.",
        "State changes after every line, so tracing execution is a reliable debugging habit.",
        "Sequence is the foundation for later topics like conditionals and loops.",
      ],
      notesLine: "Correct sequence makes program behavior predictable.",
      status: "completed",
    },
    {
      title: "Type Conversions",
      summary: "Convert strings, numbers, and booleans deliberately so input and calculations behave correctly.",
      takeawayA: "User input usually arrives as text and must often be converted before calculation.",
      takeawayB: "Safe conversion prevents logic bugs and unexpected output.",
      codeTask: "Read two marks, convert them to integers, print their total and average, and say whether the average is above 50.",
      expectedOutput: "Total, average, and pass message",
      slides: [
        "Input values are often strings, so arithmetic requires explicit conversion.",
        "Choosing the right type is part of solving the problem, not a separate cleanup step.",
        "Type conversion becomes critical when branching logic depends on numeric comparisons.",
      ],
      notesLine: "Convert early and verify types before using values in logic.",
      status: "completed",
    },
    {
      title: "Logical Operators & Conditional Statements",
      summary: "Combine conditions and make the program choose the correct path.",
      takeawayA: "Conditionals turn rules into executable decisions.",
      takeawayB: "Logical operators let multiple checks work together without messy nesting.",
      codeTask: "Write a program that checks age and membership status before granting access to a coding club.",
      expectedOutput: "Access granted or denied based on both conditions",
      slides: [
        "if, elif, and else turn business rules into program flow.",
        "and, or, and not help combine small checks into meaningful decisions.",
        "Readable conditionals are easier to debug than deeply nested guesswork.",
      ],
      notesLine: "Conditionals should express rules clearly enough to read aloud.",
      status: "completed",
    },
    {
      title: "Problem Solving and Debugging",
      summary: "Debugging is part of learning, not a sign of failure.",
      takeawayA: "A debugging loop starts by reproducing the issue and tracing exact program state.",
      takeawayB: "Small prints, clear test inputs, and calm observation usually reveal the problem.",
      codeTask: "Fix a broken script that has one syntax issue, one wrong variable name, and one incorrect comparison.",
      expectedOutput: "A corrected script with the intended output",
      slides: [
        "Debugging becomes easier when you isolate one mistake at a time.",
        "The most useful beginner questions are: what was the input, what changed, and what output did I expect?",
        "Confidence grows when mistakes become observable rather than mysterious.",
      ],
      notesLine: "Debugging is structured observation, not random trial and error.",
      status: "completed",
    },
    {
      title: "Nested Conditional Statements & Loops",
      summary: "Use nested logic only when it clarifies the rule, and combine it carefully with repetition.",
      takeawayA: "Nested structures should reflect the real decision order of the problem.",
      takeawayB: "Loops need a changing value or stopping condition to avoid getting stuck.",
      codeTask: "Build a menu-driven script that asks for a role and then repeats until the user chooses exit.",
      expectedOutput: "Role-based menu flow that exits cleanly",
      slides: [
        "Nested conditionals are useful when one decision depends on another.",
        "Loops should be traceable. You should always know what changes each round.",
        "Readable structure matters more than compressing everything into fewer lines.",
      ],
      notesLine: "When combining loops and conditionals, always identify the stop condition.",
      status: "current",
    },
    {
      title: "Understanding Coding Question Formats",
      summary: "Decode common coding prompt patterns before trying to write the solution.",
      takeawayA: "A clear reading of the input, process, and output makes coding prompts easier.",
      takeawayB: "Many beginner mistakes happen before coding starts, while reading the question.",
      codeTask: "Take a prompt, identify input, process, and output, then solve it in a clearly labeled function.",
      expectedOutput: "A function-based solution with clear I/O flow",
      slides: [
        "Problem statements usually hide structure in plain language.",
        "Underline the verbs: read, calculate, print, compare, repeat.",
        "Once the format is clear, the code becomes much easier to design.",
      ],
      notesLine: "The first solution step is to translate the prompt into steps.",
      status: "next",
    },
    {
      title: "For Loop",
      summary: "Use counted iteration when the repetition range is already known.",
      takeawayA: "for loops are ideal when the program should repeat over a clear range or collection.",
      takeawayB: "range gives controlled repetition without manual counter updates.",
      codeTask: "Print the multiplication table of a number from 1 to 10 and skip the result for 5.",
      expectedOutput: "A filtered multiplication table",
      slides: [
        "for loops reduce manual bookkeeping compared with while loops.",
        "range defines the structure of repetition clearly.",
        "continue and break should be used intentionally, not as last-minute fixes.",
      ],
      notesLine: "Use for when the repetition pattern is already known.",
      status: "locked",
    },
    {
      title: "Problem Solving",
      summary: "Solve structured problems by breaking them into input, process, and output phases.",
      takeawayA: "A good solution plan usually appears before the final code.",
      takeawayB: "Short helper steps reveal the right path faster than large guesses.",
      codeTask: "Design and code a small fee calculator that applies discounts and prints the final payable amount.",
      expectedOutput: "Final fee after valid discount rules",
      slides: [
        "Problem solving is a method, not a talent trait.",
        "Translate the story into variables, decisions, and output.",
        "Use example inputs to test whether the logic really matches the requirement.",
      ],
      notesLine: "Think in steps before writing the final program.",
      status: "locked",
    },
    {
      title: "Comparing Strings & Naming Variables",
      summary: "Write readable code by comparing text carefully and using variable names that carry meaning.",
      takeawayA: "String comparison becomes safer when input is normalized before checking.",
      takeawayB: "Strong variable names reduce the number of comments and mistakes needed later.",
      codeTask: "Read a user role as input, normalize the text, and print a different message for admin, student, or guest.",
      expectedOutput: "A normalized role-based message",
      slides: [
        "Beginner code becomes clearer when values are named after their purpose.",
        "Case and spacing can break string comparison unless you normalize input.",
        "Readable names act like built-in documentation.",
      ],
      notesLine: "Normalize text before comparison and choose names that explain intent.",
      status: "locked",
    },
    {
      title: "Lists",
      summary: "Lists hold ordered groups of values and make repeated data manageable.",
      takeawayA: "Lists help when one variable is not enough to describe the problem.",
      takeawayB: "Indexing and iteration are the core mental models for list work.",
      codeTask: "Store five marks in a list and print the highest, lowest, and average score.",
      expectedOutput: "Highest, lowest, and average values from the list",
      slides: [
        "Lists organize related values without creating many disconnected variables.",
        "Indexing gives direct access while loops and for loops give repeated access.",
        "Begin with simple reads before jumping into list updates and nested structures.",
      ],
      notesLine: "A list is useful when the problem contains many related values.",
      status: "locked",
    },
    {
      title: "Lists - 2",
      summary: "Move from reading lists to updating, slicing, and transforming them safely.",
      takeawayA: "List methods are powerful only when you understand what they change.",
      takeawayB: "Mutation should be intentional and easy to trace.",
      codeTask: "Update a shopping list by adding two items, removing one, and printing the final ordered list.",
      expectedOutput: "A final shopping list after updates",
      slides: [
        "append, remove, and slicing all change how the list is used in the program.",
        "Mutation is safe when the code still makes it obvious what changed.",
        "List transformation is a bridge to more complex problem solving later.",
      ],
      notesLine: "Every list update should be visible and purposeful.",
      status: "locked",
    },
    {
      title: "Functions",
      summary: "Functions reduce repetition and create small reusable units of logic.",
      takeawayA: "A function should do one clear job and return a useful result when needed.",
      takeawayB: "Naming and parameter design decide whether the function stays reusable.",
      codeTask: "Write three small functions to calculate rectangle area, circle area, and total bill amount.",
      expectedOutput: "Calculated outputs from three reusable functions",
      slides: [
        "Functions are the first real tool for making programs reusable.",
        "Parameters define what a function needs and return values define what it gives back.",
        "Small focused functions make debugging much easier.",
      ],
      notesLine: "If logic repeats, it is usually asking to become a function.",
      status: "locked",
    },
    {
      title: "Built-in Functions & Recursions",
      summary: "Use Python's built-in helpers wisely and understand the idea of solving a problem by reducing it.",
      takeawayA: "Built-in functions speed up common work when you understand their behavior.",
      takeawayB: "Recursion works by reducing the problem until a base case stops it.",
      codeTask: "Use built-in functions to summarize a list, then write a recursive function for factorial.",
      expectedOutput: "List summary and factorial output",
      slides: [
        "Python already includes many useful functions for everyday operations.",
        "Recursion is not magic. It is just self-calling with a stopping rule.",
        "The key test for recursion is whether each call moves closer to the base case.",
      ],
      notesLine: "Recursion is safe only when the base case is clear.",
      status: "locked",
    },
    {
      title: "Problem Solving using Recursion",
      summary: "Apply recursive thinking to simple tasks before using it in harder patterns.",
      takeawayA: "Recursive solutions should mirror the structure of the problem naturally.",
      takeawayB: "If the state does not shrink toward a base case, the recursion is wrong.",
      codeTask: "Write a recursive function that adds numbers from n down to 1.",
      expectedOutput: "Sum from n to 1",
      slides: [
        "Recursive problems become easier when you identify the smallest solvable version first.",
        "The recursive case should always reduce the work left to do.",
        "Tracing two or three calls often reveals whether the structure is correct.",
      ],
      notesLine: "Base case first, recursive step second.",
      status: "locked",
    },
    {
      title: "List Methods and Tuples",
      summary: "Differentiate between mutable lists and fixed tuples while using collection helpers effectively.",
      takeawayA: "Lists are mutable, tuples are fixed, and that difference affects design decisions.",
      takeawayB: "Collection methods are useful when the chosen data structure matches the job.",
      codeTask: "Store a week's temperatures in a tuple, convert them into a list, update one bad entry, and print the corrected data.",
      expectedOutput: "Corrected weekly temperatures",
      slides: [
        "Choose tuples for fixed grouped values and lists for changing collections.",
        "Method choice should follow the data structure, not the other way around.",
        "A small model decision early can simplify the rest of the code.",
      ],
      notesLine: "Choose the structure before choosing the method.",
      status: "locked",
    },
    {
      title: "Sets and Set Operations",
      summary: "Use sets when uniqueness and membership are more important than order.",
      takeawayA: "Sets remove duplicates and make membership checks easy.",
      takeawayB: "Intersection and union reveal overlap and coverage quickly.",
      codeTask: "Compare two sets of course skills and print the common skills and all unique skills.",
      expectedOutput: "Common skills and combined unique skills",
      slides: [
        "Sets are a strong choice when duplicates would confuse the problem.",
        "Union, intersection, and difference express relationships cleanly.",
        "This is often the simplest way to compare groups of values.",
      ],
      notesLine: "Sets are for uniqueness and overlap, not ordering.",
      status: "locked",
    },
    {
      title: "Nested Lists and String Formatting",
      summary: "Combine structured data with readable output formatting.",
      takeawayA: "Nested lists represent grouped records or matrix-like data.",
      takeawayB: "Formatted output helps learners and users verify structure quickly.",
      codeTask: "Store student names and marks in a nested list and print a formatted report card line for each student.",
      expectedOutput: "Formatted report card lines",
      slides: [
        "Nested collections model repeated records in compact ways.",
        "Readable formatting turns raw data into useful information.",
        "A good output format often makes debugging easier too.",
      ],
      notesLine: "Readable output is part of correct problem solving.",
      status: "locked",
    },
    {
      title: "Intro to Matrices & Shorthand Expressions",
      summary: "Recognize two-dimensional data and express short transformations without losing clarity.",
      takeawayA: "Matrix-like data is simply structured nested data with row and column meaning.",
      takeawayB: "Shorthand expressions are useful only when readability stays intact.",
      codeTask: "Build a small 2x2 matrix, print each row, and use a short expression to extract one column.",
      expectedOutput: "Matrix rows and extracted column values",
      slides: [
        "Matrices are best introduced as nested lists with clear row and column roles.",
        "Compact expressions can help, but only if the logic remains readable.",
        "Always prefer clarity over impressiveness in beginner code.",
      ],
      notesLine: "Use shorthand only when the meaning stays obvious.",
      status: "locked",
    },
    {
      title: "Dictionaries",
      summary: "Model real records using keys and values instead of positions.",
      takeawayA: "Dictionaries make structured information easier to read and update.",
      takeawayB: "Key-based access is often clearer than index-based access for real data.",
      codeTask: "Create a product dictionary with name, price, and stock, update one field, and print a summary.",
      expectedOutput: "Updated product summary",
      slides: [
        "Dictionaries fit real-world objects such as users, products, and settings.",
        "Keys communicate meaning directly in the code.",
        "This makes larger programs easier to read and debug.",
      ],
      notesLine: "Use dictionaries when meaning matters more than position.",
      status: "locked",
    },
    {
      title: "Problem Solving and Built-in Functions",
      summary: "Choose from Python's built-ins while still designing the solution thoughtfully.",
      takeawayA: "Built-ins help only when the overall solution structure is already clear.",
      takeawayB: "The best solutions combine planning with the right helper functions.",
      codeTask: "Read a list of marks and use built-in helpers to print the total, average, max, and min.",
      expectedOutput: "Summary statistics from the marks list",
      slides: [
        "Built-ins reduce boilerplate but do not replace reasoning.",
        "It is still important to understand what the program is solving.",
        "Use helpers after the logic is clear, not before.",
      ],
      notesLine: "The solution plan comes first, built-ins come second.",
      status: "locked",
    },
    {
      title: "Object Oriented Programming",
      summary: "See when classes become a better fit than loose variables and functions.",
      takeawayA: "OOP groups related data and behavior into a coherent structure.",
      takeawayB: "A class should model something meaningful, not exist just to sound advanced.",
      codeTask: "Create a Student class with name, marks, and a method to print a summary.",
      expectedOutput: "Student summary generated by a class method",
      slides: [
        "OOP becomes useful when data and behavior belong together.",
        "Classes are blueprints and objects are working instances.",
        "Good class design still follows the same clarity rules as functions.",
      ],
      notesLine: "Classes should group related state and behavior naturally.",
      status: "locked",
    },
    {
      title: "Understanding OOPs",
      summary: "Build fluency with the mental model behind classes, objects, attributes, and methods.",
      takeawayA: "An object carries its own data and exposes behavior through methods.",
      takeawayB: "Understanding self and instance state is more important than memorizing terms.",
      codeTask: "Create a BankAccount class with deposit, withdraw, and display_balance methods.",
      expectedOutput: "Updated balances after class method calls",
      slides: [
        "Objects are active carriers of state.",
        "Methods are behaviors that operate on that state.",
        "The main beginner win is seeing how state and behavior stay together cleanly.",
      ],
      notesLine: "Objects combine state and behavior in one readable model.",
      status: "locked",
    },
    {
      title: "Encapsulation and Inheritance",
      summary: "Protect internal state sensibly and reuse behavior through inheritance where it truly helps.",
      takeawayA: "Encapsulation reduces accidental misuse of object state.",
      takeawayB: "Inheritance is useful when a child really is a specialization of a parent.",
      codeTask: "Create a Person base class and a Student subclass with one extra field and one extra method.",
      expectedOutput: "Person and Student details printed correctly",
      slides: [
        "Encapsulation is about safe structure, not hiding everything.",
        "Inheritance should express a real relationship, not just save typing.",
        "A clean class hierarchy should still be easy to read in one pass.",
      ],
      notesLine: "Use inheritance only when the relationship is genuinely clear.",
      status: "locked",
    },
    {
      title: "Abstraction and Polymorphism",
      summary: "Focus on useful interfaces and allow different objects to behave consistently through shared contracts.",
      takeawayA: "Abstraction hides implementation details behind simpler usage.",
      takeawayB: "Polymorphism lets related objects respond to the same method name in different ways.",
      codeTask: "Create two classes with the same display method and iterate over them in one loop.",
      expectedOutput: "Consistent method calls across different objects",
      slides: [
        "Abstraction lets code stay focused on what something does.",
        "Polymorphism keeps interfaces stable while behavior varies by object.",
        "These ideas matter most when they reduce complexity for the caller.",
      ],
      notesLine: "Good interfaces reduce the need to think about internal details.",
      status: "locked",
    },
    {
      title: "Scopes and Python Libraries",
      summary: "Control where values live and start using libraries responsibly.",
      takeawayA: "Scope determines where a value can be read and safely changed.",
      takeawayB: "Libraries save time, but only when you understand the problem they are helping solve.",
      codeTask: "Write one helper function in a separate file, import it, and use it without relying on global state.",
      expectedOutput: "Imported helper output with clear local scope",
      slides: [
        "Scope errors often come from changing the wrong variable in the wrong place.",
        "Libraries should reduce work, not replace understanding.",
        "A clean file structure is part of becoming professional with Python.",
      ],
      notesLine: "Prefer local scope and purposeful imports.",
      status: "locked",
    },
    {
      title: "Error Handling and DateTime",
      summary: "Handle expected failures gracefully and work with dates and times in a practical way.",
      takeawayA: "Error handling keeps programs useful when inputs or external data go wrong.",
      takeawayB: "Date and time operations become easier when values are parsed and formatted consistently.",
      codeTask: "Read a date string, parse it safely, and print a friendly formatted output or an error message.",
      expectedOutput: "Formatted date or safe error message",
      slides: [
        "Errors should be handled close to where they matter.",
        "The goal is not to hide errors but to respond to them usefully.",
        "Dates become manageable once parsing and formatting patterns are understood.",
      ],
      notesLine: "Handle errors intentionally and format time data consistently.",
      status: "locked",
    },
    {
      title: "Programming Foundations Course Quiz",
      summary: "Consolidate the whole module before moving to the next stage.",
      takeawayA: "A course quiz checks whether the learner can connect topics, not just recall isolated facts.",
      takeawayB: "Reviewing mistakes from the quiz is more valuable than the raw score alone.",
      codeTask: "Review your wrong answers, then solve one mixed problem using conditionals, loops, and a collection.",
      expectedOutput: "A mixed-skill program using multiple foundations topics",
      slides: [
        "A full quiz reveals patterns in what still needs attention.",
        "The best revision starts with your weakest concepts.",
        "Course checkpoints should guide the next practice block.",
      ],
      notesLine: "Treat the quiz as diagnostic feedback, not just a score.",
      status: "locked",
    },
    {
      title: "Revision",
      summary: "Consolidate notes, patterns, and solved examples before moving forward.",
      takeawayA: "Revision is where scattered understanding becomes stable understanding.",
      takeawayB: "A short focused recap often unlocks more progress than rushing ahead.",
      codeTask: "Choose one previously solved problem and rewrite it with cleaner names, comments, and structure.",
      expectedOutput: "A cleaner revised solution",
      slides: [
        "Revision reduces forgetting and increases transfer to new problems.",
        "Use it to clean up both understanding and code quality.",
        "The learner should leave revision with fewer weak spots and stronger patterns.",
      ],
      notesLine: "Revision is the bridge between exposure and retention.",
      status: "locked",
    },
  ],
});

const controlFlowStudioModule = createModule({
  id: "control-flow-studio",
  title: "Control Flow Studio",
  subtitle: "Make decisions, repeat cleanly, and stop infinite loops.",
  tags: ["PYTHON", "LOGIC"],
  estimatedHoursLabel: "12 Hrs",
  progressPercent: 52,
  cheatSheets: [
    {
      id: "control-flow-map",
      title: "Control Flow Map",
      summary: "Quick reference for conditionals, loops, branch tracing, and stop conditions.",
    },
    {
      id: "loop-checklist",
      title: "Loop Checklist",
      summary: "A checklist for counters, stop conditions, and break or continue logic.",
    },
    {
      id: "conditional-patterns",
      title: "Conditional Patterns",
      summary: "Common if, elif, else structures used in beginner interview-style problems.",
    },
  ],
  topics: [
    {
      title: "Branching with Confidence",
      summary: "Use clear decisions to control program flow without losing readability.",
      takeawayA: "Every branch should represent a real rule from the problem.",
      takeawayB: "Readable branching logic reduces debugging cost later.",
      codeTask: "Build a grade classifier using thresholds and branch rules.",
      expectedOutput: "A correct grade label",
      slides: [
        "Branching is where business rules first become visible in code.",
        "Readable decisions make maintenance easier.",
        "A decision tree is often clearer before the final code is written.",
      ],
      notesLine: "A branch should mirror a real rule.",
      status: "completed",
    },
    {
      title: "Loop Control Statements & Problem Solving",
      summary: "Master break, continue, and purposeful repetition.",
      takeawayA: "Loop control statements should clarify intent, not patch broken logic.",
      takeawayB: "Clear stop conditions are the backbone of stable loops.",
      codeTask: "Filter a multiplication table using break and continue.",
      expectedOutput: "A filtered set of multiplication results",
      slides: [
        "break and continue should read like deliberate decisions.",
        "Loop control is easier once the end condition is clear.",
        "Small tests reveal loop mistakes quickly.",
      ],
      notesLine: "Use loop control to express intent, not hide confusion.",
      status: "current",
    },
    {
      title: "Debugging Nested Logic",
      summary: "Trace nested loops and conditionals without getting lost.",
      takeawayA: "Nested logic becomes manageable when state changes are written down.",
      takeawayB: "A trace table often exposes the wrong branch immediately.",
      codeTask: "Debug a nested loop that counts passing students incorrectly.",
      expectedOutput: "Corrected student pass count",
      slides: [
        "Nested logic must be traced one layer at a time.",
        "A trace table is more reliable than guessing.",
        "Debugging is easier when you test with tiny input sets first.",
      ],
      notesLine: "Trace nested logic with deliberate small examples.",
      status: "next",
    },
  ],
});

const problemSolvingLabModule = createModule({
  id: "problem-solving-lab",
  title: "Problem Solving Lab",
  subtitle: "Read prompts, break them down, and solve them under time constraints.",
  tags: ["PYTHON", "PRACTICE"],
  estimatedHoursLabel: "10 Hrs",
  progressPercent: 38,
  cheatSheets: [
    {
      id: "input-process-output",
      title: "Input / Process / Output",
      summary: "Prompt-decoding framework for beginner coding questions.",
    },
    {
      id: "tracing-template",
      title: "Tracing Template",
      summary: "A simple table layout for following variables through a program.",
    },
    {
      id: "practice-rubric",
      title: "Practice Rubric",
      summary: "How to check correctness, readability, and edge cases in one pass.",
    },
  ],
  topics: [
    {
      title: "Prompt Translation",
      summary: "Convert plain-English coding questions into Python steps and variables.",
      takeawayA: "Prompt translation is the first layer of solution design.",
      takeawayB: "The learner should identify input, process, and output before coding.",
      codeTask: "Translate a fee calculation prompt into a short function with named variables.",
      expectedOutput: "A function aligned to the prompt structure",
      slides: [
        "Prompt translation removes ambiguity before implementation.",
        "Good naming emerges from understanding the problem statement.",
        "Short plans reduce rework later.",
      ],
      notesLine: "Translate the prompt before writing code.",
      status: "current",
    },
    {
      title: "Edge Cases",
      summary: "Find the weird inputs before they find your program.",
      takeawayA: "Edge cases are usually hidden in boundaries and empty values.",
      takeawayB: "A tested edge case is cheaper than a bug report.",
      codeTask: "Write a marks processor that handles empty, low, and very high inputs safely.",
      expectedOutput: "Safe output across edge cases",
      slides: [
        "Boundaries reveal logic weaknesses fast.",
        "Edge cases make good test cases because they stress assumptions.",
        "Professional code expects variation in inputs.",
      ],
      notesLine: "Test the boundaries, not just the happy path.",
      status: "next",
    },
  ],
});

const functionsAndRecursionModule = createModule({
  id: "functions-and-recursion",
  title: "Functions and Recursion",
  subtitle: "Reusable logic, recursion, and code organization.",
  tags: ["PYTHON", "FUNCTIONS"],
  estimatedHoursLabel: "14 Hrs",
  progressPercent: 24,
  cheatSheets: [
    {
      id: "function-design-rules",
      title: "Function Design Rules",
      summary: "Keep functions small, named well, and centered around one responsibility.",
    },
    {
      id: "recursion-trace",
      title: "Recursion Trace",
      summary: "A quick method to inspect base case and recursive step behavior.",
    },
    {
      id: "return-values",
      title: "Return Values Guide",
      summary: "When to print, when to return, and why mixing them carelessly hurts reuse.",
    },
  ],
  topics: [
    {
      title: "Reusable Functions",
      summary: "Design small functions with clear parameters and return values.",
      takeawayA: "Functions should reduce repetition and improve readability.",
      takeawayB: "A function signature communicates the contract of the code.",
      codeTask: "Create a reusable bill calculator with helper functions.",
      expectedOutput: "Bill amount returned cleanly from helper functions",
      slides: [
        "A function creates a reusable unit of reasoning.",
        "Clear signatures simplify reuse and testing.",
        "Return values usually beat hidden side effects.",
      ],
      notesLine: "Make the function contract obvious from the signature.",
      status: "locked",
    },
    {
      title: "Recursive Thinking",
      summary: "Build confidence with self-referential logic through small reductions.",
      takeawayA: "Recursive code solves the small version first and builds upward.",
      takeawayB: "A missing base case is a structural error, not a small typo.",
      codeTask: "Write a recursive countdown and factorial example with printed traces.",
      expectedOutput: "Correct recursive outputs",
      slides: [
        "Recursion becomes understandable when the stopping case is explicit.",
        "Tracing two or three calls often explains the whole idea.",
        "Not every problem needs recursion, but the mental model matters.",
      ],
      notesLine: "Base case clarity comes before recursion confidence.",
      status: "locked",
    },
  ],
});

const dataCollectionsModule = createModule({
  id: "data-collections",
  title: "Data Collections",
  subtitle: "Lists, tuples, sets, dictionaries, and matrix-style data.",
  tags: ["PYTHON", "DATA"],
  estimatedHoursLabel: "16 Hrs",
  progressPercent: 16,
  cheatSheets: [
    {
      id: "collection-chooser",
      title: "Collection Chooser",
      summary: "A one-page guide for choosing lists, tuples, sets, and dictionaries.",
    },
    {
      id: "list-methods",
      title: "List Methods",
      summary: "append, extend, pop, remove, sort, and slicing in one quick sheet.",
    },
    {
      id: "dictionary-patterns",
      title: "Dictionary Patterns",
      summary: "Common key-value design patterns for student, product, and settings data.",
    },
  ],
  topics: [
    {
      title: "Working with Collections",
      summary: "Choose the right collection type for the problem instead of forcing every task into one structure.",
      takeawayA: "The right collection reduces accidental complexity.",
      takeawayB: "Data structure choice affects readability and future changes.",
      codeTask: "Model a mini student record system using a list of dictionaries.",
      expectedOutput: "Readable structured records",
      slides: [
        "Collections are design choices, not just syntax categories.",
        "Matching the structure to the problem reduces confusion later.",
        "Readable data models make functions and tests easier too.",
      ],
      notesLine: "Choose collections based on problem shape, not habit.",
      status: "locked",
    },
  ],
});

const objectOrientedPythonModule = createModule({
  id: "object-oriented-python",
  title: "Object Oriented Python",
  subtitle: "Classes, objects, attributes, methods, and OOP design.",
  tags: ["PYTHON", "OOP"],
  estimatedHoursLabel: "15 Hrs",
  progressPercent: 18,
  cheatSheets: [
    {
      id: "class-design-rules",
      title: "Class Design Rules",
      summary: "A compact guide for choosing attributes, methods, and responsibilities.",
    },
    {
      id: "oop-pillars",
      title: "OOP Pillars",
      summary: "Encapsulation, inheritance, abstraction, and polymorphism in plain language.",
    },
    {
      id: "self-reference",
      title: "self Reference Guide",
      summary: "What self means and how it relates to instance state and method calls.",
    },
  ],
  topics: [
    {
      title: "Classes & Objects",
      summary: "Start modeling state and behavior together through a clean class design.",
      takeawayA: "Classes define the structure; objects hold the working state.",
      takeawayB: "Good OOP begins with a real entity and a narrow responsibility.",
      codeTask: "Create a LibraryBook class with title, author, and a method that prints availability.",
      expectedOutput: "A LibraryBook summary and availability status",
      slides: [
        "A class is a blueprint. An object is a live instance of that blueprint.",
        "The most useful beginner win is grouping state and behavior together.",
        "A class should represent something meaningful in the system.",
      ],
      notesLine: "Classes are blueprints and objects are live instances.",
      status: "completed",
    },
    {
      title: "Attributes and Methods",
      summary: "Separate what an object knows from what it does.",
      takeawayA: "Attributes store state and methods express behavior using that state.",
      takeawayB: "Method names should read like actions the object can perform.",
      codeTask: "Build a StudentProfile class with attributes and methods to update marks and print progress.",
      expectedOutput: "Updated profile output through class methods",
      slides: [
        "Attributes answer what the object has.",
        "Methods answer what the object can do.",
        "Keeping both together improves readability and traceability.",
      ],
      notesLine: "Attributes describe state and methods act on that state.",
      status: "current",
    },
    {
      title: "Encapsulation in Practice",
      summary: "Protect object state and expose only the behavior the rest of the program needs.",
      takeawayA: "Encapsulation reduces accidental misuse of object data.",
      takeawayB: "Good interfaces keep objects usable without exposing every detail.",
      codeTask: "Create a Wallet class that updates balance only through dedicated methods.",
      expectedOutput: "Wallet balance updated through safe method calls",
      slides: [
        "Encapsulation is about safer structure, not secrecy for its own sake.",
        "Methods create disciplined entry points into object behavior.",
        "This matters more as systems get larger.",
      ],
      notesLine: "Expose behavior carefully and keep state disciplined.",
      status: "next",
    },
  ],
});

const pythonLibrariesModule = createModule({
  id: "python-libraries-and-files",
  title: "Python Libraries and Files",
  subtitle: "Modules, virtual environments, files, JSON, and datetime.",
  tags: ["PYTHON", "LIBRARIES"],
  estimatedHoursLabel: "11 Hrs",
  progressPercent: 8,
  cheatSheets: [
    {
      id: "module-imports",
      title: "Module Imports",
      summary: "How imports, helper files, and simple packages fit together.",
    },
    {
      id: "json-basics",
      title: "JSON Basics",
      summary: "Read, write, and validate small structured files safely.",
    },
    {
      id: "datetime-guide",
      title: "DateTime Guide",
      summary: "Common parsing and formatting patterns for dates and times.",
    },
  ],
  topics: [
    {
      title: "File and JSON Workflow",
      summary: "Persist data outside the running program.",
      takeawayA: "Files keep data after the script ends.",
      takeawayB: "JSON is a practical format for structured beginner projects.",
      codeTask: "Write notes to a JSON file and load them back for display.",
      expectedOutput: "Loaded notes from JSON",
      slides: [
        "Persistence turns scripts into small applications.",
        "JSON is readable and structure-friendly.",
        "Context managers keep file code safer.",
      ],
      notesLine: "Persistence starts with safe file handling.",
      status: "locked",
    },
  ],
});

const fastApiModule = createModule({
  id: "fastapi-and-apis",
  title: "FastAPI and APIs",
  subtitle: "HTTP, routes, JSON responses, and backend thinking.",
  tags: ["PYTHON", "FASTAPI"],
  estimatedHoursLabel: "14 Hrs",
  progressPercent: 0,
  cheatSheets: [
    {
      id: "http-basics",
      title: "HTTP Basics",
      summary: "A quick reference for requests, responses, methods, and status codes.",
    },
    {
      id: "fastapi-routes",
      title: "FastAPI Routes",
      summary: "Simple route patterns, query params, and JSON response design.",
    },
    {
      id: "crud-api-map",
      title: "CRUD API Map",
      summary: "Map create, read, update, and delete actions to clear API endpoints.",
    },
  ],
  topics: [
    {
      title: "HTTP and Route Thinking",
      summary: "Shift from script thinking to request-response backend thinking.",
      takeawayA: "A backend route receives data, runs logic, and returns a structured response.",
      takeawayB: "FastAPI is useful because it keeps route design explicit and readable.",
      codeTask: "Create two FastAPI endpoints: one greeting route and one score calculator route.",
      expectedOutput: "Two JSON responses from FastAPI endpoints",
      slides: [
        "Routes are backend entry points into Python logic.",
        "JSON responses make data exchange predictable.",
        "A route should have one clear responsibility.",
      ],
      notesLine: "Think in requests and responses, not just scripts.",
      status: "locked",
    },
  ],
});

const fullStackModule = createModule({
  id: "full-stack-python-app",
  title: "Full-Stack Python App",
  subtitle: "Frontend flow, FastAPI backend, persistence, and capstone build.",
  tags: ["PYTHON", "FULLSTACK"],
  estimatedHoursLabel: "18 Hrs",
  progressPercent: 0,
  cheatSheets: [
    {
      id: "fullstack-flow",
      title: "Full-Stack Flow",
      summary: "Browser action to API route to database write to UI update in one diagram.",
    },
    {
      id: "capstone-checklist",
      title: "Capstone Checklist",
      summary: "The minimum checklist for a clean beginner-friendly final build.",
    },
    {
      id: "validation-map",
      title: "Validation Map",
      summary: "Where validation belongs in a frontend and backend workflow.",
    },
  ],
  topics: [
    {
      title: "Capstone Integration",
      summary: "Connect frontend, backend, and storage into one coherent product flow.",
      takeawayA: "A full-stack app is a connected system, not isolated files.",
      takeawayB: "Validation, persistence, and feedback loops matter as much as the UI itself.",
      codeTask: "Build a task intake form that sends data to FastAPI and stores it in a database.",
      expectedOutput: "Submitted tasks saved and listed back to the user",
      slides: [
        "Full-stack thinking connects user action to durable state.",
        "Each layer should own one responsibility clearly.",
        "A polished capstone is usually a clean flow, not a giant feature list.",
      ],
      notesLine: "The capstone should prove end-to-end understanding.",
      status: "locked",
    },
  ],
});

export const mockProfessionalPythonCourse: MockProfessionalPythonCourse = {
  id: "professional-python-course",
  slug: "python",
  title: "Python",
  overview:
    "A screenshot-driven Python journey with structured modules, topic progress, mock video and slides, reading material, quizzes, MCQ practice, and coding practice.",
  totalHoursLabel: "20 Hrs",
  currentTopicId: "nested-conditional-statements-and-loops",
  nextTopicId: "understanding-coding-question-formats",
  cycles: [
    {
      id: "growth-cycle-1",
      title: "Growth Cycle 1",
      dateLabel: "Aug 23 to Sep 26",
      durationLabel: "29 Days",
      modules: [
        programmingFoundationsModule,
        controlFlowStudioModule,
        problemSolvingLabModule,
      ],
    },
    {
      id: "growth-cycle-2",
      title: "Growth Cycle 2",
      dateLabel: "Sep 27 to Oct 24",
      durationLabel: "28 Days",
      modules: [
        functionsAndRecursionModule,
        dataCollectionsModule,
        objectOrientedPythonModule,
      ],
    },
    {
      id: "growth-cycle-3",
      title: "Growth Cycle 3",
      dateLabel: "Oct 25 to Nov 21",
      durationLabel: "28 Days",
      modules: [pythonLibrariesModule, fastApiModule],
    },
    {
      id: "growth-cycle-4",
      title: "Growth Cycle 4",
      dateLabel: "Nov 22 to Dec 19",
      durationLabel: "28 Days",
      modules: [fullStackModule],
    },
  ],
};

export function getAllMockModules() {
  return mockProfessionalPythonCourse.cycles.flatMap((cycle) => cycle.modules);
}

export function getMockModuleById(moduleId: string) {
  return getAllMockModules().find((module) => module.id === moduleId) ?? null;
}

export function getMockTopicById(topicId: string) {
  for (const cycle of mockProfessionalPythonCourse.cycles) {
    for (const learningModule of cycle.modules) {
      const topic = learningModule.topics.find((entry) => entry.id === topicId);

      if (topic) {
        return {
          course: mockProfessionalPythonCourse,
          cycle,
          module: learningModule,
          topic,
        };
      }
    }
  }

  return null;
}

export function getModuleCurrentTopic(module: MockModule) {
  return (
    module.topics.find((topic) => topic.status === "current") ??
    module.topics.find((topic) => topic.status === "next") ??
    module.topics[0] ??
    null
  );
}

export function getModuleNextTopic(module: MockModule) {
  const currentIndex = module.topics.findIndex((topic) => topic.status === "current");

  if (currentIndex >= 0 && currentIndex < module.topics.length - 1) {
    return module.topics[currentIndex + 1] ?? null;
  }

  return module.topics.find((topic) => topic.status === "next") ?? null;
}

export function getAdjacentTopics(module: MockModule, topicId: string) {
  const index = module.topics.findIndex((topic) => topic.id === topicId);

  return {
    previous: index > 0 ? module.topics[index - 1] ?? null : null,
    next: index >= 0 && index < module.topics.length - 1 ? module.topics[index + 1] ?? null : null,
  };
}

export function getTopicSectionHref(topicId: string, section: TopicSectionKind) {
  return `/lessons/${topicId}?section=${section}`;
}
