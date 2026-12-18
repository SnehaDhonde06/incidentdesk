## Activity 1: Backend Code Review
- **Where:** `server/` – Routes, Controllers, Models, and Middleware
- **What I asked Code0:** Review my IncidentDesk backend architecture. Explain how Express routes, controllers, Mongoose models, authentication middleware, and role-based access control work together. Identify possible errors or improvements without modifying the code.
- **What it produced:** An explanation of the backend structure, request flow, authentication process, and possible areas for improvement.
- **What I verified myself:** Checked the suggested files and compared the explanation with my actual routes, controllers, models, and middleware.
- **What I changed or rejected:** I did not directly accept every suggestion. I kept the existing implementation where it already worked correctly.
- **Outcome:** Improved my understanding of the backend architecture and how different components work together.

## Activity 2: Debugging User Role Update API
- **Where:** `server/routes/` and `server/controllers/` – User role management
- **What I asked Code0:** Investigate why `PATCH /api/users/:id/role` returns a 404 error. Check the user routes, controller, authentication middleware, and User model. Verify whether the route exists, whether it is admin-only, and whether the request body `{"role":"engineer"}` is correct. Explain the issue before suggesting changes.
- **What it produced:** An analysis of the user role update endpoint, possible routing issues, and the required request format.
- **What I verified myself:** Checked the actual route definition and tested the PATCH request in Postman using an admin authentication token.
- **What I changed or rejected:** Used only suggestions that matched my existing backend implementation and actual API requirements.
- **Outcome:** Investigated the role update API and understood how to identify and troubleshoot route-related errors.

## Activity 3: API Testing and Test Case Review
- **Where:** IncidentDesk backend APIs – Authentication, Incidents, and Users
- **What I asked Code0:** Review my IncidentDesk APIs and suggest test cases for registration, duplicate email, invalid input, login, JWT authentication, role-based access, incident creation, updating, deletion, filtering, sorting, and user role management. Provide the HTTP method, endpoint, headers, request body, and expected status code based on my actual backend implementation.
- **What it produced:** A structured list of API testing scenarios with suggested request formats and expected responses.
- **What I verified myself:** Executed the API requests in Postman and checked the actual HTTP status codes and response messages. Also verified incident records in MongoDB Compass where required.
- **What I changed or rejected:** Corrected request URLs, methods, and request bodies wherever they did not match the actual API routes or validation rules.
- **Outcome:** Tested the main IncidentDesk API functionalities and documented the actual results against the expected results.