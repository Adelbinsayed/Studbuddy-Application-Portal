# Type-Safe API & Zod Validation Rules

## General Principle
Every piece of data entering the system from outside (HTTP body, query params, route params, env vars, file uploads) is untrusted. Zod parses and validates it before any business logic runs.

## Backend Validation (Zod + Express)

### Route-Level Validation Middleware
```typescript
// middlewares/validate.ts
import { AnyZodObject, ZodError } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export const validate = (schema: AnyZodObject) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(new ApiError(422, err.errors.map(e => e.message).join(', ')));
      } else {
        next(err);
      }
    }
  };
```

### Rules
- Every POST/PUT/PATCH route has a corresponding Zod schema in `validators/<resource>.validator.ts`.
- Schema is applied as middleware BEFORE the controller: `router.post('/', validate(createApplicationSchema), applicationController.create)`.
- Controllers NEVER manually validate `req.body` — if a field is in the controller, it passed Zod.
- Use `.strict()` on schemas to reject unknown keys — prevents mass-assignment attacks.
- Use `.transform()` to sanitize (trim strings, lowercase emails) inside the schema, not in the controller.

### Env Var Validation
```typescript
// config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.string().default('5000'),
  MONGO_URI: z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  ETHEREAL_USER: z.string().email().optional(),
  ETHEREAL_PASS: z.string().optional(),
});

export const env = envSchema.parse(process.env); // Throws on boot if invalid
```

## Frontend Validation (React Hook Form + Zod)

- ALL forms use `react-hook-form` with `@hookform/resolvers/zod`.
- Share Zod schemas between frontend and backend where possible (put in a `shared/validators/` folder or package).
- Show inline validation messages tied to field via `formState.errors` — never use `alert()`.
- Form labels use real `<label htmlFor="...">` — never placeholder-only labels.

## API Response Shape

Always use a consistent wrapper:
```typescript
// utils/apiResponse.ts
export const success = (res, data, message = 'Success', statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

export const paginated = (res, data, total, page, limit) =>
  res.status(200).json({ success: true, data, pagination: { total, page, limit, pages: Math.ceil(total / limit) } });
```

- NEVER return raw Mongoose documents — always use `.lean()` and strip sensitive fields (`passwordHash`, `__v`).
- Paginated endpoints always return `{ data: [], pagination: { total, page, limit, pages } }`.
