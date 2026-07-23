# Phase 3 UI Flow: Customer Authentication

## 1. Login Page (`/login`)
**Purpose:** Allow existing users to authenticate and access their accounts.

### Wireframe (ASCII)
```
[Header: Let It Beans Coffee]                      [EN | TH]
------------------------------------------------------------

          +--------------------------------------+
          |            Welcome Back              |
          |                                      |
          |  [ Email Address                  ]  |
          |  [ Password                       ]  |
          |                                      |
          |  (Error message area - red text)     |
          |                                      |
          |  [          Sign In               ]  |
          |                                      |
          |  Don't have an account? Sign Up      |
          +--------------------------------------+

------------------------------------------------------------
[Footer]
```

### Components Required
- `AuthFormContainer`: Centered white card layout.
- `InputField`: Minimalist text/password input with soft borders.
- `AuthSubmitButton`: Dark slate primary button.
- `ErrorMessage`: Red text area for validation/auth failures.

---

## 2. Sign Up Page (`/signup`)
**Purpose:** Allow new users to create an account.

### Wireframe (ASCII)
```
[Header: Let It Beans Coffee]                      [EN | TH]
------------------------------------------------------------

          +--------------------------------------+
          |           Create Account             |
          |                                      |
          |  [ Full Name                      ]  |
          |  [ Email Address                  ]  |
          |  [ Password                       ]  |
          |                                      |
          |  (Error message area - red text)     |
          |                                      |
          |  [       Create Account           ]  |
          |                                      |
          |  Already have an account? Sign In    |
          +--------------------------------------+

------------------------------------------------------------
[Footer]
```

### Components Required
- Reuses `AuthFormContainer`, `InputField`, `AuthSubmitButton`, `ErrorMessage`.

## 3. Accessibility & i18n
- **Colors:** Inputs must have visible focus states (`focus:ring-2 focus:ring-slate-900`) for keyboard navigation. Error text must meet contrast requirements.
- **i18n:** All form labels (`Email`, `Password`, `Full Name`), buttons (`Sign In`, `Create Account`), and error messages must be added to `en.json` and `th.json`.
- **Validation:** Client-side validation should show inline errors under the respective fields before form submission.
