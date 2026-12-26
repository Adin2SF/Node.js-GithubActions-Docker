# Node.js CI/CD Pipeline with GitHub Actions and Docker Hub

## 1. Project overview

This project demonstrates a CI/CD workflow for a sample Node.js HTTP application. GitHub Actions runs automated tests on pushes and pull requests targeting `main`. After tests pass on a push to `main`, a reusable workflow builds a Docker image and publishes it to Docker Hub.

**Pipeline:** GitHub push / pull request → GitHub Actions → test → Docker build → Docker Hub push.

> This project publishes a container image to Docker Hub. It does not deploy the running container to a hosting server or cloud platform.

## 2. Architecture

```text
Developer
   |
   | git push
   v
GitHub repository (main)
   |
   v
.github/workflows/main.yml
   |
   +----> reusable-test.yml
   |          |
   |          +--> Checkout --> Set up Node.js --> npm test
   |
   +----> reusable-docker-publish.yml (only after tests pass,
              and only for pushes to main)
              |
              +--> Checkout
              +--> Docker Buildx
              +--> Docker Hub login (GitHub Secrets)
              +--> Build image
              +--> Push SHA tag and latest tag
                         |
                         v
                 Docker Hub repository
```

## 3. Technology stack

| Technology | Purpose |
|---|---|
| Node.js 22 | Runs the sample HTTP application |
| Node.js built-in test runner | Runs automated tests |
| Git and GitHub | Version control and source repository |
| GitHub Actions | CI/CD automation |
| YAML | Defines workflow and reusable workflow jobs |
| Docker | Packages the application into an image |
| Docker Hub | Stores the published image |
| Shell | Optional local CI helper script |

## 4. Repository structure

```text
nodejs-demo-app/
├── .github/
│   └── workflows/
│       ├── main.yml
│       ├── reusable-test.yml
│       └── reusable-docker-publish.yml
├── scripts/
│   └── local-ci.sh
├── src/
│   └── server.js
├── test/
│   └── server.test.js
├── .dockerignore
├── .gitignore
├── Dockerfile
├── package.json
└── README.md
```

## 5. Run the application locally

Prerequisites: Node.js 22+ and npm.

```bash
node --version
npm --version
npm start
```

Open `http://localhost:3000/`. The health endpoint is `http://localhost:3000/health`.

Run tests:

```bash
npm test
```

## 6. Build and run with Docker locally

Build the image:

```bash
docker build -t nodejs-demo-app:local .
```

Run the container:

```bash
docker run --rm -p 3000:3000 nodejs-demo-app:local
```

Test it in another terminal:

```bash
curl http://localhost:3000/
curl http://localhost:3000/health
```

## 7. Configure GitHub and Docker Hub

1. Create a Docker Hub account and create a repository named `nodejs-demo-app`.
2. Create a Docker Hub access token with the permissions needed to push images.
3. Push this project to a GitHub repository. The default branch should be `main`.
4. In GitHub, open **Settings → Secrets and variables → Actions**.
5. Add these repository secrets:

| Secret name | Value |
|---|---|
| `DOCKERHUB_USERNAME` | Your Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token (not your account password) |

Never put credentials directly in YAML, source code, or the Dockerfile.

## 8. GitHub Actions workflow

The entry-point workflow is `.github/workflows/main.yml`.

- `push` to `main`: runs tests, then builds and pushes the image if tests pass.
- `pull_request` targeting `main`: runs tests, but does not publish an image.
- `workflow_dispatch`: allows a manual run from the Actions tab. Publishing is still restricted to a push event on `main`.

The workflow calls two reusable workflows:

- `reusable-test.yml`: checks out the code, configures Node.js, and runs `npm test`.
- `reusable-docker-publish.yml`: logs in to Docker Hub using secrets, builds the image, and pushes it.

The image is published with two tags:

```text
<dockerhub-username>/nodejs-demo-app:<full-commit-sha>
<dockerhub-username>/nodejs-demo-app:latest
```

The commit-SHA tag makes each published build identifiable and traceable.

## 9. Verify the pipeline

1. Commit and push a change to the `main` branch.
2. Open the GitHub repository's **Actions** tab.
3. Open the `Node.js CI/CD` workflow run.
4. Confirm the test job succeeds.
5. Confirm the Docker publish job succeeds.
6. Open Docker Hub and verify the `nodejs-demo-app` repository has the new SHA and `latest` tags.

If tests fail, the publish job is skipped because it depends on the test job.

## 10. Optional local CI helper

On Linux, macOS, or Git Bash with Docker available:

```bash
chmod +x scripts/local-ci.sh
./scripts/local-ci.sh
```

This runs the tests and builds a local Docker image. It does not push to Docker Hub.

## 11. Troubleshooting

| Problem | What to check |
|---|---|
| Tests fail | Review the test output and application changes |
| Docker Hub login fails | Check the username and access token repository secrets |
| Push is denied | Confirm the Docker Hub repository exists and the token can push |
| Workflow does not run | Check `.github/workflows/`, branch name, YAML syntax, and Actions settings |
| Image is not published for a PR | Expected: publishing is restricted to pushes on `main` |

## 12. Interview questions

1. What is CI/CD?
2. How do GitHub Actions work?
3. What are GitHub Actions runners?
4. What is the difference between jobs and steps?
5. How are secrets secured in GitHub Actions?
6. How should deployment or pipeline errors be handled?
7. Explain the Docker build-and-push workflow.
8. How can you test a CI/CD pipeline locally?
9. Why use reusable workflows?

## 13. Project outcome

The project demonstrates automated testing and Docker image publishing using GitHub Actions. It uses reusable YAML workflow definitions to separate testing from image publishing and make the pipeline easier to reuse in similar repositories.

**Scope:** Continuous Integration + container image delivery to Docker Hub. Running the image in a production environment is a separate deployment stage and is not included here.
