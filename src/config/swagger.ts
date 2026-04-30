import swaggerJSDoc from "swagger-jsdoc";

const swaggerOptions: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AuthNexus API",
      version: "1.0.0",
      description: "Authentication API with user signup, login, and session management",
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        SignupRequest: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: {
              type: "string",
              minLength: 3,
              example: "John Doe",
            },
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            password: {
              type: "string",
              minLength: 8,
              example: "securePass123",
            },
          },
        },
        SignupResponse: {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "User created successfully",
            },
            user: {
              type: "string",
              description: "User ID",
              example: "clxyz1234567890",
            },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "Error message details",
            },
          },
        },
        UserListResponse: {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "Users listed successfully",
            },
            users: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: {
                    type: "string",
                    example: "clxyz1234567890",
                  },
                  name: {
                    type: "string",
                    example: "John Doe",
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "[EMAIL_ADDRESS]",
                  },
                },
              },
            },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            password: {
              type: "string",
              minLength: 8,
              example: "securePass123",
            },
          },
        },
        LoginResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            message: {
              type: "string",
              example: "User logged in successfully",
            },
            user: {
              type: "string",
              description: "User ID",
              example: "clxyz1234567890",
            },
            accessToken: {
              type: "string",
              description: "Access token",
              example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
            },
          },
        },

        LogoutResponse: {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "User logged out successfully",
            },
            success: {
              type: "boolean",
              example: true,
            },
          },
        },
      },
    },
    paths: {
      "/api/v1/user/signup": {
        post: {
          summary: "Register a new user",
          tags: ["User"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SignupRequest" }
              }
            }
          },
          responses: {
            "201": {
              description: "User created successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/SignupResponse" }
                }
              }
            },
            "400": {
              description: "Validation error or email already exists",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            },
            "500": {
              description: "Internal server error",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            }
          }
        }
      },
      "/api/v1/user/login": {
        post: {
          summary: "Login a user",
          tags: ["User"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginRequest" }
              }
            }
          },
          responses: {
            "201": {
              description: "User logged in successfully. Access token returned and cookies set.",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/LoginResponse" }
                }
              }
            },
            "400": {
              description: "Validation error, email not found, or invalid password",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            },
            "500": {
              description: "Internal server error",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            }
          }
        }
      },
      "/api/v1/user/logout": {
        post: {
          summary: "Logout a user",
          tags: ["User"],
          security: [{ bearerAuth: [] }],
          responses: {
            "200": {
              description: "User logged out successfully and cookies cleared",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/LogoutResponse" }
                }
              }
            },
            "400": {
              description: "Bad Request - Missing tokens",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            },
            "401": {
              description: "Unauthorized - Invalid or missing token",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            },
            "500": {
              description: "Internal server error",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            }
          }
        }
      },
      "/api/v1/user/list/users": {
        get: {
          summary: "List all users",
          tags: ["User"],
          security: [{ bearerAuth: [] }],
          responses: {
            "200": {
              description: "List of users successfully retrieved",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/UserListResponse" }
                }
              }
            },
            "401": {
              description: "Unauthorized - Invalid or missing token",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            },
            "500": {
              description: "Internal server error",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" }
                }
              }
            }
          }
        }
      }
    }
  },
  apis: ["./src/routes/*.ts"],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);
