-- Quiz questions for DSA lessons dsa-101 to dsa-105.
with q (node_id, order_index, question, options, correct_answer) as (
  values
    ('dsa-101', 0, 'What does f(n) = O(g(n)) state?', '["g bounds f from below", "c·g bounds f from above for all large n", "f and g are equal for large n", "f describes only the worst-case input"]'::jsonb, 1),
    ('dsa-101', 1, 'Which is true of 3n + 2?', '["It is Ω(n²)", "It is Θ(n²)", "It is O(n²)", "It is O(1)"]'::jsonb, 2),
    ('dsa-101', 2, 'What is the Θ class of 5n³ + 3n² + 1?', '["Θ(n³)", "Θ(n²)", "Θ(5n)", "Θ(n⁵)"]'::jsonb, 0),
    ('dsa-101', 3, 'Which statement about linear search is correct?', '["Its best case is Θ(n)", "Its worst case is Θ(1)", "Big O can only describe its worst case", "Its best case is Θ(1) and its worst case is Θ(n)"]'::jsonb, 3),
    ('dsa-101', 4, 'How many comparisons does checking every pair of n items once make?', '["n", "n(n - 1) / 2", "n log n", "2n"]'::jsonb, 1),
    ('dsa-102', 0, 'A loop over n items is followed by a separate loop over m items. What is the cost?', '["Θ(n·m)", "Θ(n^m)", "Θ(n + m)", "Θ(log(n·m))"]'::jsonb, 2),
    ('dsa-102', 1, 'The inner loop runs i times for each i from 0 to n - 1. What is the total?', '["Θ(n²)", "Θ(n)", "Θ(n log n)", "Θ(log n)"]'::jsonb, 0),
    ('dsa-102', 2, 'A variable starts at 1 and doubles until it reaches n. How many steps are taken?', '["Θ(n)", "Θ(n²)", "Θ(√n)", "Θ(log n)"]'::jsonb, 3),
    ('dsa-102', 3, 'What is 1 + 2 + 4 + ... + n, where n is a power of two?', '["Θ(n log n)", "Θ(n)", "Θ(n²)", "Θ(log n)"]'::jsonb, 1),
    ('dsa-102', 4, 'Which change most likely removes a factor of n from repeated membership tests?', '["Sorting the list before every test", "Slicing the list first", "Storing the values in a set", "Using a while loop"]'::jsonb, 2),
    ('dsa-103', 0, 'What must every terminating recursive function have?', '["Two recursive calls", "A global variable", "A reachable base case", "A loop"]'::jsonb, 2),
    ('dsa-103', 1, 'What does T(n) = T(n/2) + Θ(1) solve to?', '["Θ(log n)", "Θ(n)", "Θ(n log n)", "Θ(1)"]'::jsonb, 0),
    ('dsa-103', 2, 'What does T(n) = 2T(n/2) + n solve to?', '["Θ(n)", "Θ(n²)", "Θ(log n)", "Θ(n log n)"]'::jsonb, 3),
    ('dsa-103', 3, 'What does T(n) = 4T(n/2) + n solve to?', '["Θ(n log n)", "Θ(n²)", "Θ(n)", "Θ(n⁴)"]'::jsonb, 1),
    ('dsa-103', 4, 'Why is caching so effective for Fibonacci?', '["It removes the base case", "The same subproblems repeat many times", "It makes Python optimise tail calls", "It removes the need for any stack"]'::jsonb, 1),
    ('dsa-104', 0, 'What is auxiliary space?', '["Memory used by the input only", "Total disk space", "Extra memory used beyond the input", "The number of operations"]'::jsonb, 2),
    ('dsa-104', 1, 'What is the auxiliary space of a recursive sum over n elements?', '["Θ(n)", "Θ(1)", "Θ(n²)", "Θ(log n)"]'::jsonb, 0),
    ('dsa-104', 2, 'What is quicksort''s worst-case stack space without extra care?', '["O(1)", "O(log n)", "O(n log n)", "O(n)"]'::jsonb, 3),
    ('dsa-104', 3, 'Which expression builds a new list?', '["items.reverse()", "items[::-1]", "items.append(1)", "items.clear()"]'::jsonb, 1),
    ('dsa-104', 4, 'What is the auxiliary space of insertion sort?', '["Θ(n)", "Θ(log n)", "Θ(1)", "Θ(n²)"]'::jsonb, 2),
    ('dsa-105', 0, 'What does amortised analysis bound?', '["The cost on random inputs only", "The fastest single operation", "The total cost of a sequence of operations", "The memory of the input"]'::jsonb, 2),
    ('dsa-105', 1, 'What is the amortised cost of append with capacity doubling?', '["O(1)", "O(log n)", "O(n)", "O(n²)"]'::jsonb, 0),
    ('dsa-105', 2, 'What is the worst-case cost of a single append?', '["Θ(1)", "Θ(log n)", "Θ(n²)", "Θ(n)"]'::jsonb, 3),
    ('dsa-105', 3, 'Why shrink only below one quarter full?', '["To copy more often", "To avoid repeated resizing at the boundary", "To make pop quadratic", "To keep capacity odd"]'::jsonb, 1),
    ('dsa-105', 4, 'In the potential method, what does a resize do?', '["Builds up potential", "Spends stored potential", "Makes potential irrelevant", "Turns the analysis into a probability"]'::jsonb, 1)
), inserted as (
  insert into public.node_quizzes (subject_id, node_id, order_index, question, options)
  select s.id, q.node_id, q.order_index, q.question, q.options
  from q join public.subjects s on s.slug = 'dsa'
  returning id, node_id, order_index
)
insert into public.node_quiz_answers (node_quiz_id, correct_answer)
select i.id, q.correct_answer
from inserted i join q on q.node_id = i.node_id and q.order_index = i.order_index;
