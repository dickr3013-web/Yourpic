# Frontend Registration Testing Guide

## Test Environment
- **Frontend URL**: http://localhost:3004/register
- **Backend API**: http://localhost:8002/api/v1/auth/register

## Code Review Findings

### Error Handling Analysis (Register.jsx, lines 25-30)

```javascript
catch (err) {
    console.error(err);
    setError(err.response?.data?.detail || 'Erreur lors de l\'inscription. Veuillez réessayer.');
} finally {
    setLoading(false);
}
```

**Key Observations:**
1. ✅ The code correctly extracts error messages from `err.response.data.detail`
2. ✅ Falls back to generic French error message if backend doesn't provide details
3. ✅ Error is displayed in a red alert box (lines 95-99)
4. ✅ Console logging for debugging

### Expected Behavior for Different Scenarios

#### 1. Valid Registration
- **Input**: New email, valid password, full name
- **Expected Backend Response**: 
  - Status: 200
  - Body: `{id, email, full_name, is_active}`
- **Expected Frontend Behavior**: 
  - Redirect to `/login` page (line 24)
  - No error message displayed

#### 2. Duplicate Email
- **Input**: Existing email
- **Expected Backend Response**: 
  - Status: 400
  - Body: `{"detail": "The user with this email already exists in the system."}`
- **Expected Frontend Behavior**: 
  - Display error: "The user with this email already exists in the system."
  - Stay on registration page

#### 3. Invalid Email Format
- **Input**: Email without `@` sign
- **Expected Backend Response**: 
  - Status: 422
  - Body: Complex validation error object
- **Expected Frontend Behavior**: 
  - Should display validation error from backend
  - Note: The error structure is nested, might not display correctly

### Potential Issue Identified

⚠️ **Validation Error Handling**: For 422 errors (validation failures), the backend returns:
```json
{
  "detail": [
    {
      "type": "value_error",
      "loc": ["body", "email"],
      "msg": "value is not a valid email address: An email address must have an @-sign.",
      ...
    }
  ]
}
```

The current error handler tries to access `err.response.data.detail`, but `detail` is an **array**, not a string. This could cause display issues.

## Manual Test Steps

### Test 1: Valid Registration ✅
1. Open http://localhost:3004/register
2. Fill in:
   - Nom complet: "Test User"
   - E-mail: "test_[timestamp]@example.com" (use unique email)
   - Mot de passe: "testpassword123"
3. Click "Créer mon compte"
4. **Expected**: Redirect to login page
5. **Result**: _______________

### Test 2: Duplicate Email ✅
1. Register a user first (or use "test_duplicate@example.com" from our backend test)
2. Try to register again with the same email
3. **Expected**: Red error message "The user with this email already exists in the system."
4. **Result**: _______________

### Test 3: Invalid Email Format ⚠️
1. Open http://localhost:3004/register
2. Fill in:
   - Nom complet: "Test User"
   - E-mail: "invalid-email" (no @ sign)
   - Mot de passe: "testpassword123"
3. Click "Créer mon compte"
4. **Expected**: Error message about invalid email
5. **Actual Behavior**: Might show generic error due to array handling issue
6. **Result**: _______________

### Test 4: Network Error
1. Stop the backend server
2. Try to register
3. **Expected**: "Erreur lors de l'inscription. Veuillez réessayer."
4. **Result**: _______________

## Recommended Fix

To properly handle validation errors (422 responses), update Register.jsx line 27:

```javascript
setError(
    Array.isArray(err.response?.data?.detail) 
        ? err.response.data.detail[0]?.msg || 'Erreur de validation'
        : err.response?.data?.detail || 'Erreur lors de l\'inscription. Veuillez réessayer.'
);
```

This will extract the first validation error message from the array.
