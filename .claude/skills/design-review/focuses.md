# Focus checklists

Each item detects a red flag. Read only the section of the chosen focus. Skip items that the code has no place for, such as SQL in a drawing library.

## 1 Errors

1. Can this error be **defined out of existence** (make the API idempotent, make the empty case a no-op)?
2. Are exceptions **aggregated** in one handler instead of try/catch per call site?
3. Are low-level errors **masked** at the layer that can handle them, instead of thrown raw to the caller?
4. Copy-pasted `console.error` + `throw` blocks → one error policy.
5. Does every thrown error force every caller to think? (High cognitive load.)

## 2 Conventions

1. Same concept, same name — everywhere. Different concept, different name.
2. One way to do each thing (one fetch pattern, one date format, one folder layout per feature).
3. Conventions enforced by lint/types, not by memory.
4. Obvious code: if a reader needs tribal knowledge, it's a finding.

## 3 Layers

1. **Different layer, different abstraction** — adjacent layers with near-identical interfaces are a red flag.
2. Pass-through methods and pass-through variables (a function that only forwards is not a layer).
3. Frontend code that knows table names, error codes, or SQL details = leakage across the stack.
4. Cross-cutting concerns (auth, sanitization, logging) pulled **down** into the lowest sensible layer, not repeated per feature.

## 4 Comments

1. Comments describe what is **not obvious from the code** — a comment that repeats the code is a finding.
2. Interface comments (what/why for callers) separated from implementation comments (how/why inside).
3. Every public module/function of the domain has an interface comment; abstractions without one are incomplete.
4. Comments written near the code they describe; stale comments flagged.

## 5 Patterns

1. A pattern must remove complexity, not add vocabulary — over-application is itself the red flag.
2. Prefer **somewhat general-purpose**: general interface, current-needs implementation.
3. Decorators/wrappers sparingly — each layer must change the abstraction.
4. Singletons/global state: hidden coupling, flag it.

## 6 Encapsulation

1. Getter/setter pairs are **shallow methods** — they expose internals as if fields were public. Replace with methods that _do_ something for the caller.
2. Exposing internal representation (raw rows, raw client, internal maps) = information leakage.
3. If callers transform the data after every get, the transformation belongs inside the module (pull complexity down).

## 7 Classes or functions

1. Classes must be **deep**: small interface, big functionality. Many tiny classes = classitis.
2. Use a class when there is state + invariants to protect; use plain functions for stateless transforms.
3. Composition over inheritance; implementation inheritance only with a documented reason.
4. If a subclass overrides most of its parent, the hierarchy is wrong.
