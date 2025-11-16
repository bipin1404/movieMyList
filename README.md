# MyList Service

NestJS backend for "My List" feature (Add/Remove/List) using TypeScript, MongoDB, Redis, Jest, Docker, and Terraform for AWS ECS deployment.

## Quick start (local)

Prereqs: Node 18+, Docker, Docker Compose

1. Install dependencies
```bash
npm ci

### Swagger / API docs

When the app is running locally (port 4000 by default), the Swagger UI is available at:



=> Start services

docker-compose up --build -d

=> Build

npm run build

=> Seed the DB (in another terminal)

npm run seed

=> npm run seed

npm run start:dev

=> Test APIs

Add item:
curl -X POST http://localhost:8000/api/v1/mylist \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-1" \
  -d '{"contentId":"movie-1","contentType":"movie","title":"Movie 1"}'

List items:
curl "http://localhost:8000/api/v1/mylist?page=1&limit=10" -H "x-user-id: test-user-1"

Remove item:
curl -X DELETE http://localhost:8000/api/v1/mylist/movie-1 -H "x-user-id: test-user-1"

=> Tests
Start docker-compose then:

npm test -- --runInBand


=> Deploy to AWS (Terraform + ECS Fargate)
See infra/terraform. You need:
AWS creds configured
TF_VAR_mongo_uri set (MongoDB Atlas URI)
AWS_ACCOUNT_ID, AWS_REGION set

Example:
cd infra/terraform
export AWS_REGION=ap-south-1
export AWS_ACCOUNT_ID=123456789012
export TF_VAR_mongo_uri="mongodb+srv://..."
export TF_VAR_image_tag="mytag"
terraform init
terraform apply -auto-approve -var="aws_account_id=${AWS_ACCOUNT_ID}" -var="image_tag=${TF_VAR_image_tag}"

=> Notes
This repo includes a MongooseConnectionProvider which exposes a connected Mongoose instance as 'MONGO_CONNECTION' token for advanced usage.
Auth is mocked with x-user-id header for the assignment.
Cache invalidation uses Redis key pattern deletion — acceptable for this assignment; for large scale, consider a per-user key set or Lua scripts.
Terraform provisions real AWS resources — costs will apply. Destroy when done: terraform destroy -auto-approve.

=> Project Folder layout 

mylist-service/
├─ .github/
│  └─ workflows/
│     └─ ci.yml
├─ docker/
│  └─ Dockerfile
├─ infra/
│  └─ terraform/
│     ├─ provider.tf
│     ├─ variables.tf
│     ├─ main.tf
│     └─ outputs.tf
├─ scripts/
│  ├─ seed.ts
│  └─ build_and_push_ecr.sh
├─ src/
│  ├─ main.ts
│  ├─ app.module.ts
│  ├─ common/
│  │  └─ middleware/
│  │     └─ user.middleware.ts
│  ├─ infra/
│  │  ├─ cache/
│  │  │  └─ redis.provider.ts
│  │  └─ database/
│  │     └─ mongoose.provider.ts
│  ├─ modules/
│  │  ├─ health/
│  │  │  ├─ health.module.ts
│  │  │  └─ health.controller.ts
│  │  ├─ content/
│  │  │  └─ schemas/
│  │  │     ├─ movie.schema.ts
│  │  │     └─ tvshow.schema.ts
│  │  └─ mylist/
│  │     ├─ dto/
│  │     │  ├─ add-item.dto.ts
│  │     │  └─ list-query.dto.ts
│  │     ├─ schemas/
│  │     │  └─ mylist-item.schema.ts
│  │     ├─ mylist.controller.ts
│  │     ├─ mylist.service.ts
│  │     └─ mylist.module.ts
│  └─ tests/
│     └─ integration/
│        └─ mylist.e2e-spec.ts
├─ docker-compose.yml
├─ package.json
├─ tsconfig.json
├─ jest.config.js
├─ .eslintrc.js
├─ .gitignore
└─ README.md
