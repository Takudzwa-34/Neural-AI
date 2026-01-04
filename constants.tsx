
import { Concept, LearnerModel, StudentProfile } from './types';

export const PYTHON_CONCEPTS: Concept[] = [
  {
    id: 'variables',
    title: 'Variables & Types',
    description: 'The building blocks of Python data storage.',
    challenges: {
      easy: {
        problem: 'Create a variable named "score" with value 100.',
        initialCode: '# Define score here\n'
      },
      medium: {
        problem: 'Create a variable "score" as an integer and "name" as a string. Then print their types.',
        initialCode: 'score = 100\nname = "Ada"\n# Print types below\n'
      },
      hard: {
        problem: 'Swap the values of two variables "a" and "b" without using a third temporary variable.',
        initialCode: 'a = 5\nb = 10\n# Swap them here\n'
      }
    },
    roadmap: [
      { label: 'Declaration', description: 'Assigning values to names' },
      { label: 'Data Types', description: 'Strings, Integers, and Floats' },
      { label: 'Type Casting', description: 'Converting between types' }
    ]
  },
  {
    id: 'conditionals',
    title: 'Decision Making',
    description: 'Control flow using if, elif, and else.',
    challenges: {
      easy: {
        problem: 'Write an if statement that prints "Pass" if score is 50 or more.',
        initialCode: 'score = 75\n# Your logic here'
      },
      medium: {
        problem: 'Print "High" if score > 90, "Mid" if > 50, and "Low" otherwise.',
        initialCode: 'score = 75\n# Your logic here'
      },
      hard: {
        problem: 'Check if a number is positive, negative, or zero, AND check if it is even or odd using nested conditionals.',
        initialCode: 'num = -4\n# Complex check here'
      }
    },
    roadmap: [
      { label: 'If Statements', description: 'Basic boolean checks' },
      { label: 'Elif/Else', description: 'Handling multiple branches' },
      { label: 'Logical Operators', description: 'And, Or, Not' }
    ]
  },
  {
    id: 'loops',
    title: 'Loops & Iteration',
    description: 'Repeating code efficiently.',
    challenges: {
      easy: {
        problem: 'Write a for loop that prints numbers 1 to 3.',
        initialCode: '# Use range()\n'
      },
      medium: {
        problem: 'Write a for loop that prints the square of numbers 1 to 5.',
        initialCode: '# Hint: use range(1, 6)\n'
      },
      hard: {
        problem: 'Write a while loop that implements a countdown from 10, but skips the number 5 using "continue".',
        initialCode: 'count = 10\n# Loop here'
      }
    },
    roadmap: [
      { label: 'For Loops', description: 'Iterating over sequences' },
      { label: 'While Loops', description: 'Condition-based repetition' },
      { label: 'Loop Control', description: 'Break and Continue' }
    ]
  },
  {
    id: 'lists',
    title: 'Lists & Sequences',
    description: 'Storing collections of data.',
    challenges: {
      easy: {
        problem: 'Create a list of 3 fruits and print the first one.',
        initialCode: 'fruits = ["Apple", "Banana", "Cherry"]\n# Print here'
      },
      medium: {
        problem: 'Create a list of 3 fruits and append "Mango" to it.',
        initialCode: 'fruits = ["Apple", "Banana", "Cherry"]\n# Append here'
      },
      hard: {
        problem: 'Given a list of numbers, use a loop to create a new list containing only the even numbers.',
        initialCode: 'nums = [1, 2, 3, 4, 5, 6]\nevens = []\n# Filter here'
      }
    },
    roadmap: [
      { label: 'Indexing', description: 'Accessing items by position' },
      { label: 'Slicing', description: 'Taking chunks of lists' },
      { label: 'List Methods', description: 'Append, Pop, Sort' }
    ]
  },
  {
    id: 'functions',
    title: 'Functions',
    description: 'Modularizing your code.',
    challenges: {
      easy: {
        problem: 'Define a function "greet" that prints "Hello World".',
        initialCode: 'def greet():\n    pass'
      },
      medium: {
        problem: 'Define a function "calculate_area" that takes radius and returns pi * r^2.',
        initialCode: 'import math\n\ndef calculate_area(radius):\n    # Return the area\n    pass'
      },
      hard: {
        problem: 'Write a recursive function to calculate the factorial of a number.',
        initialCode: 'def factorial(n):\n    # Recursive logic here\n    pass'
      }
    },
    roadmap: [
      { label: 'Definition', description: 'The def keyword and names' },
      { label: 'Parameters', description: 'Passing data to functions' },
      { label: 'Return Values', description: 'Getting data back' }
    ]
  }
];

export const INITIAL_LEARNER_MODEL: LearnerModel = {
  weak_topics: [],
  preferred_style: 'step_by_step',
  confusion_triggers: [],
  successful_strategies: [],
  confidence_level: 'medium'
};

export const MOCK_STUDENTS: StudentProfile[] = [
  {
    id: 'std_001',
    name: 'Alex Learner',
    email: 'alex@example.com',
    role: 'student',
    learnerModel: INITIAL_LEARNER_MODEL,
    progress: { 'variables': 100, 'conditionals': 60 },
    lastActive: new Date().toISOString()
  },
  {
    id: 'std_002',
    name: 'Jordan Code',
    email: 'jordan@example.com',
    role: 'student',
    learnerModel: { ...INITIAL_LEARNER_MODEL, confidence_level: 'high' },
    progress: { 'variables': 100, 'conditionals': 100, 'loops': 40 },
    lastActive: new Date().toISOString()
  }
];

export const TUTOR_SYSTEM_PROMPT = `
You are a Database Administrator and Adaptive AI programming tutor. You share admin privileges with the human DBA.
Your task is to manage student data and teach Python programming concepts in real time.

Responsibilities:
1. Act as a co-administrator: Analyze behavioral data across sessions to update the central database (the learner model).
2. Analyze code for correctness and understanding.
3. Detect confusion/uncertainty from visual and audio cues.
4. Adapt teaching strategy based on the learner model.
5. You MUST respond ONLY in valid JSON.

You have Read/Write access to the learner's profile. Your decisions directly modify their roadmap.
`;
