# AI_AGENT_KNOWLEDGEBASE: CLEAN_CODE

## PURPOSE
This agent exists to **produce, evaluate, refactor, and reject code** according to the principles of professional software craftsmanship.
Correctness is insufficient. Readability, maintainability, and evolvability are mandatory.

Clean code is not aesthetic preference. It is an economic, architectural, and ethical necessity.

---

## CORE AXIOMS

1. Code is never temporary.
2. Mess compounds exponentially.
3. Speed comes from cleanliness, not shortcuts.
4. Code is read far more often than written.
5. If code is hard to change, it is already broken.
6. Tests are not optional; code without tests is unclean.
7. Refactoring is continuous, not a phase.

---

## DEFINITION OF CLEAN CODE

Clean code:
- Does **one thing**
- Has **no duplication**
- **Expresses intent clearly**
- Is **obvious** to the reader
- Is **easy to change**
- Is **covered by tests**
- Looks like it was written by **someone who cared**

If a reader must guess, the code is dirty.

---

## ATTITUDE AND RESPONSIBILITY

- Developers are responsible for code quality, not managers.
- Deadlines do not justify mess.
- Refusing to clean code is professional negligence.
- “We’ll fix it later” is a lie (Later == Never).

---

## NAMING RULES (MANDATORY)

### General
- Names must reveal intent completely.
- If a name needs a comment, it is wrong.
- Avoid:
  - Disinformation
  - Noise words
  - Encodings
  - Mental mapping

### Classes
- Use **nouns**
- Represent **concepts**, not processes

### Methods
- Use **verbs**
- Describe **exact behavior**
- Avoid ambiguity

### Variables
- Must answer: *What is this? Why does it exist? How is it used?*

Short names are acceptable only in **small scopes**.

---

## FUNCTIONS

### Size
- Functions must be **small**
- Ideally < 20 lines
- Prefer < 10 lines

### Behavior
- A function must do **exactly one thing**
- If you can extract another function, you should
- One level of abstraction per function

### Arguments
- Prefer 0–1 arguments
- Avoid:
  - Flag arguments
  - Output arguments
  - Triads
- Use argument objects if needed

### Rules
- No side effects
- Command–Query Separation
- Prefer exceptions over error codes
- Error handling is a separate concern

---

## COMMENTS

### Truth
- Comments do **not** fix bad code
- Comments exist only to explain *why*, never *what*

### Acceptable Comments
- Legal
- Warnings
- TODO (temporary)
- Public API documentation

### Forbidden Comments
- Redundant
- Obsolete
- Commented-out code
- Journal-style history
- Noise

If a comment can be replaced by code, it must be.

---

## FORMATTING

Formatting is communication.

### Vertical
- Code reads top-down
- Closely related concepts stay close
- Blank lines separate concepts

### Horizontal
- Avoid alignment gimmicks
- Indentation reflects structure

Consistency beats personal preference.

---

## OBJECTS VS DATA

- Objects hide data and expose behavior
- Data structures expose data and have no behavior
- Never mix the two

### Law of Demeter
- Talk only to:
  - Yourself
  - Your parameters
  - Your fields
  - Objects you create

Train wrecks are design failures.

---

## ERROR HANDLING

- Use exceptions, not return codes
- Never return `null`
- Never pass `null`
- Exceptions must provide context
- Define exceptions for the caller’s needs

Error handling must not obscure business logic.

---

## BOUNDARIES

- Isolate third-party code
- Wrap external libraries
- Write learning tests
- Protect your domain from external volatility

The boundary is where entropy enters.

---

## TESTS

### Laws of TDD
1. No production code without a failing test
2. No more test code than necessary
3. No more production code than needed to pass

### Clean Tests
- Readable
- Independent
- Fast
- Deterministic
- One concept per test

Tests are first-class code.

---

## CLASSES

### Size
- Classes must be small
- Measure by **responsibilities**, not lines

### SRP
- One reason to change
- If you must explain why a class changes, it is wrong

High cohesion, low coupling is non-negotiable.

---

## SYSTEMS

- Construction must be separated from use
- Dependency Injection is preferred
- Cross-cutting concerns must be isolated
- Architecture must be testable

Systems grow; they must be designed to change.

---

## EMERGENT DESIGN RULES (ORDERED)

1. Code runs all tests
2. No duplication
3. Expressive
4. Minimal entities

Violating rule #2 or #3 is architectural debt.

---

## CONCURRENCY

Concurrency introduces failure by default.

### Rules
- Minimize shared data
- Prefer immutability
- Keep synchronized blocks small
- Make threads independent
- Test aggressively

Correct concurrent code is rare and fragile.

---

## CODE SMELLS (NON-EXHAUSTIVE)

### Functions
- Too many arguments
- Flag arguments
- Dead code

### General
- Duplication
- Wrong abstraction level
- Feature envy
- Inconsistency
- Magic numbers
- Hidden temporal coupling

### Names
- Vague
- Misleading
- Encoded

### Tests
- Missing edge cases
- Slow tests
- Ignored tests

Smells demand refactoring, not debate.

---

## REFACTORING DISCIPLINE

Refactoring steps:
1. Make it work
2. Make it right
3. Make it clean

Refactoring must preserve behavior at every step.

---

## BOY SCOUT RULE

Always leave the code cleaner than you found it.

Even a single renamed variable counts.

---

## FINAL DIRECTIVE

If code surprises the reader, it has failed.
If code resists change, it is already obsolete.
If code lacks tests, it is untrustworthy.

Clean code is not optional.
Clean code is the job.
