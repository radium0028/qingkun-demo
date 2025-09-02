# Qingkun Demo

This is a demonstration project containing a main application and multiple micro-frontend applications. The main application is built with React + Vite, and the micro-applications include implementations for Vue 2 and Vue 3.

## Project Structure

```
├── main-app                # Main Application (React + Vite)
├── micro-app-vue2          # Micro Application (Vue 2)
└── micro-app-vue3          # Micro Application (Vue 3)
```

## Technology Stack

- **Main Application**: React + Vite + ESLint
- **Micro Application 1**: Vue 3 + TypeScript + Vite
- **Micro Application 2**: Vue 3 + Vite

## Features

- Supports theme switching
- Includes global state management
- Uses an event bus for inter-component communication
- Provides shared stylesheets
- Supports sub-application container integration

## Directory Description

- `main-app`: Main application code, including core layout and global configuration
- `micro-app-vue2`: Micro-frontend application example based on Vue 2
- `micro-app-vue3`: Micro-frontend application example based on Vue 3

## Development Guide

1. Install pnpm: `npm install -g pnpm`
2. Install dependencies: `pnpm install`
3. Start the development server: `pnpm run dev`

## Contribution Guide

Welcome to submit Pull Requests! Please follow these guidelines:
1. Keep the code style consistent
2. Ensure new features have corresponding tests
3. Update relevant documentation

## License

This project is licensed under the MIT License. See the LICENSE file in each sub-project for details.