# Node.js CI/CD Pipeline using GitHub Actions and Docker

## 1. Project Overview

This project demonstrates the implementation of an automated CI/CD pipeline for a Node.js application using **GitHub Actions, Docker, and Docker Hub**.

Whenever code is pushed to the `main` branch, GitHub Actions automatically executes the application tests, builds a Docker image, and publishes the image to Docker Hub.

The objective is to automate the application testing and Docker image delivery process without manually executing each step.

### Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Runs the application |
| npm | Executes application commands and tests |
| Git | Version control |
| GitHub | Source code repository |
| GitHub Actions | CI/CD automation |
| Docker | Containerizes the application |
| Docker Hub | Stores Docker images |
| YAML | Defines the CI/CD workflow |
| Shell | Executes local automation commands |

## 2. Architecture and Workflow

```text
Developer
   |
   | 1. Writes / modifies application code
   v
Git Repository
   |
   | 2. Git push to main
   v
GitHub Repository
   |
   | 3. Triggers GitHub Actions
   v
GitHub Actions Workflow
   |
   v
Test Job
   |
   |-- Checkout source code
   |-- Set up Node.js
   |-- Install dependencies (if required)
   |-- Run automated tests
   |
   v
Tests Passed?
   |
   v
Docker Image Build
   |
   |-- Build Docker image
   |-- Authenticate with Docker Hub
   |-- Tag image
   |
   v
Push Image to Docker Hub
   |
   |-- Commit SHA tag
   |-- latest tag
   |
   v
Docker Hub Repository
```

**Pipeline behaviour:**

- Push to `main`: Runs tests and publishes the Docker image if tests pass.
- Pull request to `main`: Runs tests only.
- Manual workflow dispatch: Runs the workflow; image publishing is restricted to pushes to `main`.

## 3. Project Structure

```text
nodejs-demo-app/
│
├── .github/
│   └── workflows/
│       └── main.yml
│
├── scripts/
│   └── local-ci.sh
│
├── src/
│   └── server.js
│
├── test/
│   └── server.test.js
│
├── .dockerignore
├── .gitignore
├── Dockerfile
├── package.json
└── README.md
```

### Important Files

| File | Description |
|---|---|
| `src/server.js` | Contains the Node.js HTTP server application. |
| `test/server.test.js` | Contains automated tests for the application. |
| `package.json` | Defines project metadata, Node.js requirements, and npm scripts. |
| `Dockerfile` | Contains instructions to build the Docker image. |
| `.dockerignore` | Excludes unnecessary files from the Docker build context. |
| `.gitignore` | Specifies files Git should not track. |
| `.github/workflows/main.yml` | Defines the complete GitHub Actions CI/CD pipeline. |
| `scripts/local-ci.sh` | Provides a helper script for local CI checks. |

## 4. Application Details

The project contains a simple Node.js HTTP server with two endpoints.

| Endpoint | Purpose |
|---|---|
| `/` | Returns the application welcome message. |
| `/health` | Returns the application health status. |

### Run the Application Locally

Open the terminal in the project root directory.

Start the application:

```bash
npm start
```

Expected output:

```text
Server listening on port 3000
```

Open the following URLs in your browser:

**Home endpoint**

```text
http://localhost:3000/
```

Expected response:

```json
{
  "message": "Hello from the Node.js CI/CD demo!",
  "service": "nodejs-demo-app"
}
```

**Health endpoint**

```text
http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok"
}
```

Stop the application using:

```text
Ctrl + C
```

## 5. Execute Automated Tests

The project uses Node.js's built-in test runner.

Execute:

```bash
npm test
```

The tests verify that the application endpoints return the expected responses.

Expected result:

```text
tests 2
pass 2
fail 0
```

The exact output formatting may vary.

## 6. Docker Containerization

The application is packaged into a Docker image using the `Dockerfile`.

### Dockerfile

```dockerfile
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src

USER node
EXPOSE 3000

CMD ["node", "src/server.js"]
```

### Dockerfile Instructions

| Instruction | Purpose |
|---|---|
| `FROM` | Selects the Node.js base image. |
| `ENV` | Sets the environment variable. |
| `WORKDIR` | Sets the working directory inside the image. |
| `COPY` | Copies application files into the image. |
| `USER` | Runs the application as a non-root user. |
| `EXPOSE` | Documents the application port. |
| `CMD` | Defines the application startup command. |

### Build the Docker Image

Execute from the project root:

```bash
docker build -t nodejs-demo-app:local .
```

Verify that the image has been created:

```bash
docker images
```

### Run the Docker Container

```bash
docker run -d --name nodejs-container -p 3000:3000 nodejs-demo-app:local
```

Verify the running container:

```bash
docker ps
```

Access the application:

```text
http://localhost:3000/
```

Stop and remove the container:

```bash
docker stop nodejs-container
docker rm nodejs-container
```

## 7. GitHub Repository Setup and Source Code Management

Create a GitHub repository named:

```text
nodejs-demo-app
```

Initialize Git in the project directory:

```bash
git init
```

Check the repository status:

```bash
git status
```

Stage the project files:

```bash
git add .
```

Commit the changes:

```bash
git commit -m "Initial commit - Node.js CI/CD project"
```

Set the main branch:

```bash
git branch -M main
```

Connect the local repository to GitHub:

```bash
git remote add origin https://github.com/USERNAME/nodejs-demo-app.git
```

Replace `USERNAME` with your GitHub username.

Push the source code:

```bash
git push -u origin main
```

The source code and GitHub Actions workflow are now available in the remote repository.

## 8. Docker Hub Configuration

Create a Docker Hub repository named:

```text
nodejs-demo-app
```

The image will be published using the following naming convention:

```text
DOCKERHUB_USERNAME/nodejs-demo-app
```

Generate a Docker Hub Personal Access Token with **Read & Write** permissions.

Do not use your Docker Hub account password in the workflow.

## 9. Configure GitHub Secrets

GitHub Actions requires Docker Hub credentials to authenticate and publish images.

Navigate to:

`GitHub Repository → Settings → Secrets and variables → Actions`

Create the following repository secrets:

| Secret Name | Value |
|---|---|
| `DOCKERHUB_USERNAME` | Your Docker Hub username |
| `DOCKERHUB_TOKEN` | Your Docker Hub access token |

These credentials are accessed securely by the GitHub Actions workflow.

Never hardcode credentials in the YAML file or commit them to the repository.

## 10. GitHub Actions CI/CD Pipeline

The complete pipeline is defined in:

```text
.github/workflows/main.yml
```

The workflow contains two jobs:

### Job 1: Test Node.js Application

This job:

1. Checks out the source code.
2. Sets up the required Node.js version.
3. Executes automated tests using `npm test`.

The Docker publishing job will not run unless this job succeeds.

### Job 2: Build and Push Docker Image

This job:

1. Checks out the source code.
2. Sets up Docker Buildx.
3. Authenticates with Docker Hub using GitHub Secrets.
4. Builds the Docker image.
5. Publishes the image to Docker Hub.

The image is published with two tags:

| Tag | Purpose |
|---|---|
| Commit SHA | Identifies the exact source-code commit used to build the image. |
| `latest` | Identifies the latest image published by this workflow. |

### Workflow Execution Conditions

| Event | Test Job | Docker Publish Job |
|---|---|---|
| Push to `main` | Yes | Yes, if tests pass |
| Pull request to `main` | Yes | No |
| Manual dispatch | Yes | No |

**Important:** This project automates testing and Docker image publishing. It does not deploy the application to a live server or production environment.

## 11. Execute the Complete CI/CD Pipeline

After configuring the workflow and GitHub Secrets, make a change to the application.

For example, update the welcome message in:

```text
src/server.js
```

Save the file and execute:

```bash
git status
git add .
git commit -m "Updated application message"
git push
```

### Monitor the Pipeline

Navigate to:

`GitHub Repository → Actions`

Open the latest workflow execution.

Verify that both jobs complete successfully:

**Job 1: Test Node.js Application**

- Checkout source code
- Set up Node.js
- Run automated tests

**Job 2: Build and Push Docker Image**

- Checkout source code
- Set up Docker Buildx
- Log in to Docker Hub
- Build Docker image
- Push Docker image

## 12. Verify the Published Docker Image

Open Docker Hub and navigate to:

`Repositories → nodejs-demo-app → Tags`

You should find:

```text
latest
<commit-sha>
```

The image has now been successfully published.

### Pull the Published Image

Replace `DOCKERHUB_USERNAME` with your Docker Hub username.

```bash
docker pull DOCKERHUB_USERNAME/nodejs-demo-app:latest
```

### Run the Published Image

```bash
docker run -d --name nodejs-demo-container -p 3000:3000 DOCKERHUB_USERNAME/nodejs-demo-app:latest
```

Access the application:

```text
http://localhost:3000/
```

You should see the updated application message.

Stop and remove the container:

```bash
docker stop nodejs-demo-container
docker rm nodejs-demo-container
```

## 13. Key DevOps Concepts Demonstrated

Through this project, the following concepts are implemented:

- Source Code Management using Git and GitHub.
- Continuous Integration using GitHub Actions.
- Automated application testing.
- Containerization using Docker.
- Docker image creation and tagging.
- Docker Hub authentication.
- Secure credential management using GitHub Secrets.
- Automated Docker image publishing.
- CI/CD workflow orchestration using YAML.
- Job dependencies and conditional execution.

## 14. Final Project Outcome

The completed project demonstrates an automated workflow in which a developer pushes application code to GitHub, GitHub Actions runs the automated tests, builds a Docker image, and publishes the image to Docker Hub when the required conditions are satisfied.

**Result:** A working Node.js application with automated testing and Docker image publishing through GitHub Actions.