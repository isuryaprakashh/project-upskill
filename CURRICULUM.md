# Project Upskill 2.0 curriculum

Four tracks, one small target a day. This file is generated from `shared/curriculum/*.json` (run `node shared/scripts/build-content.mjs` after editing them).

## Daily rhythm

| Day | After the daily Vidya Bodha article |
|---|---|
| Mon, Thu | DSA in Java |
| Tue, Fri | Java + Backend |
| Wed, Sat, Sun | Python + AI/ML (Sunday is the light day) |
| Any day | Up to 3 due revisions (gaps: 1, 3, 7, 16, 35, 70 days) |

No backlog: Today always shows the next article and the next session of that day's track. Missed days never add work.

## Track 4: System Design (Vidya Bodha)

Audited on the live site (https://www.vidya-bodha.com/) on 2026-12-03. Collected from the live site on the audit date. The site lists difficulty per learning path only and does not list prerequisites, so difficulty is the path level and prerequisites are not recorded. Articles are listed in the reading order Project Upskill uses.

**Findings:** the site has **8 learning paths** (DevOps Fundamentals is new since the 7 listed in the brief) and **80 articles**. 75 are in paths, with no article in more than one path, and 5 are archive-only. Nothing was dropped: all 80 are in the reading order below.

**Order:** the preferred order was kept: System Design Fundamentals, Backend Engineering Fundamentals, HLD Interview Prep, LLD Classics, Microservices, Distributed Systems, AI and ML Foundations. DevOps Fundamentals goes after Microservices, because containers come before running many services. The 5 archive-only articles go last. Within each path, the site's own order is used.

**Tiers:** Core = SD Fundamentals, Backend Fundamentals, LLD essentials, and the 8 most-asked HLD designs. Recommended = the remaining HLD, Microservices, DevOps, AI/ML, Python internals and AWS exam tips. Advanced = Distributed Systems, Sagas and data ownership, Google Docs, Maps and Discord, and the Netflix ML design. Optional = the JS internals, writing, and CCA-F exam articles.

**AWS:** for 38 articles, the matching AWS service unlocks only after the article is marked as read (concept first). Each one links to AWS's own overview page. Reading only: no paid labs.

| # | Article | Path | Tier | Min | AWS after reading |
|---|---|---|---|---|---|
| 1 | [System Design for Beginners: How to Start With HLD and LLD](https://www.vidya-bodha.com/articles/system-design-for-beginners-how-to-start-with-hld-and-lld) | System Design Fundamentals | Core | 55 |  |
| 2 | [Design a Load Balancer](https://www.vidya-bodha.com/articles/design-a-load-balancer) | System Design Fundamentals | Core | 5 | Elastic Load Balancing |
| 3 | [Design a Content Delivery Network](https://www.vidya-bodha.com/articles/design-a-content-delivery-network) | System Design Fundamentals | Core | 5 | Amazon CloudFront |
| 4 | [Design Consistent Hashing](https://www.vidya-bodha.com/articles/design-consistent-hashing) | System Design Fundamentals | Core | 5 | Amazon DynamoDB partitions |
| 5 | [Design A Unique ID Generator in Distributed Systems](https://www.vidya-bodha.com/articles/design-a-unique-id-generator-in-distributed-systems) | System Design Fundamentals | Core | 6 |  |
| 6 | [Design A Distributed Cache](https://www.vidya-bodha.com/articles/design-a-distributed-cache) | System Design Fundamentals | Core | 4 | Amazon ElastiCache |
| 7 | [A Complete Guide to Redis](https://www.vidya-bodha.com/articles/a-complete-guide-to-redis) | System Design Fundamentals | Core | 26 | Amazon ElastiCache for Redis |
| 8 | [Design a Distributed Key-Value store](https://www.vidya-bodha.com/articles/design-a-distributed-key-value-store) | System Design Fundamentals | Core | 5 | Amazon DynamoDB |
| 9 | [Design A Rate Limiter](https://www.vidya-bodha.com/articles/design-a-rate-limiter) | System Design Fundamentals | Core | 5 | Amazon API Gateway throttling |
| 10 | [Apache Kafka: Crash Course](https://www.vidya-bodha.com/articles/apache-kafka-crash-course) | System Design Fundamentals | Core | 9 | Amazon MSK |
| 11 | [Design A Distributed Message Queue](https://www.vidya-bodha.com/articles/design-a-distributed-message-queue) | System Design Fundamentals | Core | 19 | Amazon SQS and SNS |
| 12 | [Design an Authentication System](https://www.vidya-bodha.com/articles/design-an-authentication-system) | System Design Fundamentals | Core | 5 | Amazon Cognito |
| 13 | [Design A Notification System](https://www.vidya-bodha.com/articles/design-a-notification-system) | System Design Fundamentals | Core | 3 | Amazon SNS |
| 14 | [HTTP & Routing](https://www.vidya-bodha.com/articles/http-and-routing) | Backend Engineering Fundamentals | Core | 9 | Amazon Route 53 |
| 15 | [Serialization, Deserialization, Authentication and Authorization](https://www.vidya-bodha.com/articles/serialization-deserialization-authentication-and-authorization) | Backend Engineering Fundamentals | Core | 8 | AWS IAM |
| 16 | [Validation, Transformation, Controllers, Middlewares](https://www.vidya-bodha.com/articles/validation-transformation-controllers-middlewares) | Backend Engineering Fundamentals | Core | 7 |  |
| 17 | [Rest API Design](https://www.vidya-bodha.com/articles/rest-api-design) | Backend Engineering Fundamentals | Core | 7 | Amazon API Gateway |
| 18 | [Databases in Depth Part-1](https://www.vidya-bodha.com/articles/databases-in-depth-part-1) | Backend Engineering Fundamentals | Core | 18 | Amazon RDS |
| 19 | [Databases in Depth Part-2](https://www.vidya-bodha.com/articles/databases-in-depth-part-2) | Backend Engineering Fundamentals | Core | 18 | Amazon RDS read replicas |
| 20 | [Databases in Depth Part-3](https://www.vidya-bodha.com/articles/databases-in-depth-part-3) | Backend Engineering Fundamentals | Core | 17 | Amazon Aurora |
| 21 | [Caching, Task Queues, Error Handling, Logging, Monitoring](https://www.vidya-bodha.com/articles/caching-task-queues-error-handling-logging-monitoring) | Backend Engineering Fundamentals | Core | 10 | Amazon CloudWatch |
| 22 | [Security, Scaling & Performance, Concurrency & Parallelism](https://www.vidya-bodha.com/articles/security-scaling-and-performance-concurrency-and-parallelism) | Backend Engineering Fundamentals | Core | 12 | Amazon EC2 Auto Scaling |
| 23 | [Tricky HLD Patterns for interviews](https://www.vidya-bodha.com/articles/tricky-hld-patterns-for-interviews) | HLD Interview Prep | Core | 10 |  |
| 24 | [Design Bit.ly and Pastebin](https://www.vidya-bodha.com/articles/design-bit-ly-and-pastebin) | HLD Interview Prep | Core | 3 |  |
| 25 | [Design Autocomplete For Search Engines](https://www.vidya-bodha.com/articles/design-autocomplete-for-search-engines) | HLD Interview Prep | Core | 5 | Amazon OpenSearch Service |
| 26 | [Design A News-Feed System](https://www.vidya-bodha.com/articles/design-a-news-feed-system) | HLD Interview Prep | Core | 7 |  |
| 27 | [Design A Chat System](https://www.vidya-bodha.com/articles/design-a-chat-system) | HLD Interview Prep | Core | 8 | API Gateway WebSocket APIs |
| 28 | [Design Twitter](https://www.vidya-bodha.com/articles/design-twitter) | HLD Interview Prep | Core | 20 |  |
| 29 | [Design Instagram](https://www.vidya-bodha.com/articles/design-instagram) | HLD Interview Prep | Recommended | 18 | Amazon S3 |
| 30 | [Design Reddit](https://www.vidya-bodha.com/articles/design-reddit) | HLD Interview Prep | Recommended | 17 |  |
| 31 | [Design Tinder](https://www.vidya-bodha.com/articles/design-tinder) | HLD Interview Prep | Recommended | 21 |  |
| 32 | [System Design Of A Proximity Service](https://www.vidya-bodha.com/articles/system-design-of-a-proximity-service) | HLD Interview Prep | Recommended | 16 |  |
| 33 | [Design Youtube](https://www.vidya-bodha.com/articles/design-youtube) | HLD Interview Prep | Core | 7 | Amazon S3 and CloudFront |
| 34 | [Design Spotify](https://www.vidya-bodha.com/articles/design-spotify) | HLD Interview Prep | Recommended | 16 |  |
| 35 | [Design Netflix](https://www.vidya-bodha.com/articles/design-netflix) | HLD Interview Prep | Recommended | 24 |  |
| 36 | [Design Medium](https://www.vidya-bodha.com/articles/design-medium) | HLD Interview Prep | Recommended | 23 |  |
| 37 | [Design Leetcode](https://www.vidya-bodha.com/articles/design-leetcode) | HLD Interview Prep | Recommended | 21 |  |
| 38 | [Design Amazon](https://www.vidya-bodha.com/articles/design-amazon) | HLD Interview Prep | Core | 23 |  |
| 39 | [Design Airbnb](https://www.vidya-bodha.com/articles/design-airbnb) | HLD Interview Prep | Recommended | 24 |  |
| 40 | [Design Google Drive](https://www.vidya-bodha.com/articles/design-google-drive) | HLD Interview Prep | Recommended | 26 | Amazon S3 |
| 41 | [Design Google Docs](https://www.vidya-bodha.com/articles/design-google-docs) | HLD Interview Prep | Advanced | 24 |  |
| 42 | [Design Google Maps](https://www.vidya-bodha.com/articles/design-google-maps) | HLD Interview Prep | Advanced | 21 | Amazon Location Service |
| 43 | [Design Discord](https://www.vidya-bodha.com/articles/design-discord) | HLD Interview Prep | Advanced | 15 |  |
| 44 | [Design A Metrics Monitoring and Alerting System](https://www.vidya-bodha.com/articles/design-a-metrics-monitoring-and-alerting-system) | HLD Interview Prep | Recommended | 20 | Amazon CloudWatch |
| 45 | [Design A Web Crawler](https://www.vidya-bodha.com/articles/design-a-web-crawler) | HLD Interview Prep | Recommended | 11 |  |
| 46 | [LLD Concepts](https://www.vidya-bodha.com/articles/lld-concepts) | LLD Classics | Core | 10 |  |
| 47 | [Design a basic Music System](https://www.vidya-bodha.com/articles/design-a-basic-music-system) | LLD Classics | Recommended | 5 |  |
| 48 | [Design a Parking Lot](https://www.vidya-bodha.com/articles/design-a-parking-lot) | LLD Classics | Core | 3 |  |
| 49 | [Design a Vending Machine](https://www.vidya-bodha.com/articles/design-a-vending-machine) | LLD Classics | Core | 11 |  |
| 50 | [Design Youtube](https://www.vidya-bodha.com/articles/lld-design-youtube) | LLD Classics | Recommended | 10 |  |
| 51 | [Mental Model for Microservices](https://www.vidya-bodha.com/articles/mental-model-for-microservices) | Microservices | Recommended | 4 |  |
| 52 | [Monolith To Microservices](https://www.vidya-bodha.com/articles/monolith-to-microservices) | Microservices | Recommended | 5 | Amazon ECS |
| 53 | [Service Decomposition And Boundaries](https://www.vidya-bodha.com/articles/service-decomposition-and-boundaries) | Microservices | Recommended | 4 |  |
| 54 | [Inter-Service Communication](https://www.vidya-bodha.com/articles/inter-service-communication) | Microservices | Recommended | 6 | Amazon EventBridge |
| 55 | [Data Ownership And Read Models](https://www.vidya-bodha.com/articles/data-ownership-and-read-models) | Microservices | Advanced | 5 |  |
| 56 | [Distributed Transactions, Sagas, and Consistency](https://www.vidya-bodha.com/articles/distributed-transactions-sagas-and-consistency) | Microservices | Advanced | 7 | AWS Step Functions |
| 57 | [DevOps Bootcamp #1 - Docker](https://www.vidya-bodha.com/articles/devops-bootcamp-1-docker) | DevOps Fundamentals | Recommended | 29 | Amazon ECR |
| 58 | [Kubernetes, Explained Simply: The Complete Guide](https://www.vidya-bodha.com/articles/kubernetes-explained-simply-the-complete-guide) | DevOps Fundamentals | Recommended | 29 | Amazon EKS |
| 59 | [Distributed Systems Part-1 (Introduction)](https://www.vidya-bodha.com/articles/distributed-systems-part-1-introduction) | Distributed Systems | Advanced | 7 |  |
| 60 | [Distributed Systems Part-2 (Time, Order, and Causality)](https://www.vidya-bodha.com/articles/distributed-systems-part-2-time-order-and-causality) | Distributed Systems | Advanced | 7 |  |
| 61 | [Distributed Systems Part-3 (Replication Strategies)](https://www.vidya-bodha.com/articles/distributed-systems-part-3-replication-strategies) | Distributed Systems | Advanced | 8 | Amazon RDS Multi-AZ |
| 62 | [Distributed Systems Part-4 (Consistency Models)](https://www.vidya-bodha.com/articles/distributed-systems-part-4-consistency-models) | Distributed Systems | Advanced | 7 | DynamoDB read consistency |
| 63 | [Distributed Systems Part-5 (Consensus Algorithms)](https://www.vidya-bodha.com/articles/distributed-systems-part-5-consensus-algorithms) | Distributed Systems | Advanced | 8 |  |
| 64 | [Distributed Systems Part-6 (Partitioning and Sharding)](https://www.vidya-bodha.com/articles/distributed-systems-part-6-partitioning-and-sharding) | Distributed Systems | Advanced | 7 | DynamoDB partitioning |
| 65 | [Distributed Systems Part-7 (Failure Detection and Fault Tolerance)](https://www.vidya-bodha.com/articles/distributed-systems-part-7-failure-detection-and-fault-tolerance) | Distributed Systems | Advanced | 7 |  |
| 66 | [Distributed Systems Part-8 (Distributed Transactions Revisited)](https://www.vidya-bodha.com/articles/distributed-systems-part-8-distributed-transactions-revisited) | Distributed Systems | Advanced | 12 |  |
| 67 | [AI Terminology Explained](https://www.vidya-bodha.com/articles/ai-terminology-explained) | AI and ML Foundations | Recommended | 6 |  |
| 68 | [GenAI Foundations - How LLMs actually work](https://www.vidya-bodha.com/articles/genai-foundations-how-llms-actually-work) | AI and ML Foundations | Recommended | 17 | Amazon Bedrock |
| 69 | [Tokens, Tokenization and Context Windows](https://www.vidya-bodha.com/articles/tokens-tokenization-and-context-windows) | AI and ML Foundations | Recommended | 13 |  |
| 70 | [Transformers, Minus the Math](https://www.vidya-bodha.com/articles/transformers-minus-the-math) | AI and ML Foundations | Recommended | 13 |  |
| 71 | [Training vs Inference: How LLMs Are Made, and How They’re Served](https://www.vidya-bodha.com/articles/training-vs-inference-how-llms-are-made-and-how-they-re-served) | AI and ML Foundations | Recommended | 15 | Amazon SageMaker |
| 72 | [Same Prompt, Different Answer: Sampling and Decoding Explained](https://www.vidya-bodha.com/articles/same-prompt-different-answer-sampling-and-decoding-explained) | AI and ML Foundations | Recommended | 12 |  |
| 73 | [Prompts Are Code: Prompt Engineering as Real Engineering](https://www.vidya-bodha.com/articles/prompts-are-code-prompt-engineering-as-real-engineering) | AI and ML Foundations | Recommended | 13 |  |
| 74 | [Everything About Machine Learning](https://www.vidya-bodha.com/articles/everything-about-machine-learning) | AI and ML Foundations | Recommended | 10 |  |
| 75 | [Netflix Recommendation System - Machine Learning System Design](https://www.vidya-bodha.com/articles/netflix-recommendation-system-machine-learning-system-design) | AI and ML Foundations | Advanced | 9 | Amazon Personalize |
| 76 | [Python's Inner Working - Behind The Scenes](https://www.vidya-bodha.com/articles/python-s-inner-working-behind-the-scenes) | Standalone articles | Recommended | 10 |  |
| 77 | [AWS Certified Solutions Architect - Associate SAA-C03 Exam Tricks](https://www.vidya-bodha.com/articles/aws-certified-solutions-architect-associate-saa-c03-exam-tricks) | Standalone articles | Recommended | 6 | AWS Skill Builder |
| 78 | [How JavaScript Executes The Code - Behind The Scenes](https://www.vidya-bodha.com/articles/how-javascript-executes-the-code-behind-the-scenes) | Standalone articles | Optional | 8 |  |
| 79 | [How To Get Started With Writing- Technical and Creative](https://www.vidya-bodha.com/articles/how-to-get-started-with-writing-technical-and-creative) | Standalone articles | Optional | 5 |  |
| 80 | [A Complete Guide For Claude Certified Architect Foundations (CCA-F) Exam](https://www.vidya-bodha.com/articles/a-complete-guide-for-claude-certified-architect-foundations-cca-f-exam) | Standalone articles | Optional | 16 |  |

### Paths

| Path | Level | Articles | URL |
|---|---|---|---|
| System Design Fundamentals | Beginner | 13 | https://www.vidya-bodha.com/paths/system-design-fundamentals |
| Backend Engineering Fundamentals | Beginner | 9 | https://www.vidya-bodha.com/paths/backend-engineering-fundamentals |
| HLD Interview Prep | Intermediate | 23 | https://www.vidya-bodha.com/paths/hld-interview-prep |
| LLD Classics | Beginner | 5 | https://www.vidya-bodha.com/paths/lld-classics |
| Microservices | Intermediate | 6 | https://www.vidya-bodha.com/paths/microservices |
| DevOps Fundamentals | Beginner | 2 | https://www.vidya-bodha.com/paths/devops-fundamentals |
| Distributed Systems | Advanced | 8 | https://www.vidya-bodha.com/paths/distributed-systems |
| AI and ML Foundations | Beginner | 9 | https://www.vidya-bodha.com/paths/ai-and-ml-foundations |
| Standalone articles | Archive only | 5 | https://www.vidya-bodha.com/articles |

## Track 1: Java + Backend Engineering

Each lesson goes check (skip it if you already know it), why it matters, learn, code, practice, recap and note.


**Core Java**

- `j01` Java fundamentals, the parts that bite: Know exactly what a variable holds, and why == lies to you about Strings.
- `j02` Classes and encapsulation in a real app: Model an Order the way a backend does, with rules the object protects itself.
- `j03` Interfaces and abstraction: why PaymentGateway is an interface: Use interfaces to decouple what your code needs from how it is done.
- `j04` Inheritance, polymorphism and composition: Know when to extend a class, and when to hold one instead.
- `j05` Collections Framework: picking the right one: Choose List, Set, Map or Deque by the operations you need, and know their costs.
- `j06` How HashMap works, and the equals/hashCode contract: Explain HashMap internals in an interview and avoid the classic key bug.
- `j07` Generics: one Repository for every entity: Read and write generic types confidently, including bounds and wildcards.
- `j08` Exceptions: designing errors, not just catching them: Throw meaningful exceptions and handle them at the right layer.
- `j09` Lambdas and functional interfaces: Read and write lambdas, and know which functional interface fits.
- `j10` Streams: transforming data without loops: Use map, filter, collect and groupingBy to write report-style code clearly.
- `j11` Optional, records and immutability: Model absent values and data carriers cleanly.
- `j12` Threads and ExecutorService: Run work in parallel the way production code does, with thread pools.
- `j13` Concurrency: race conditions and how to prevent them: Spot shared mutable state and fix it with the right tool.
- `j14` CompletableFuture: async without callback soup: Compose async calls: run in parallel, combine, handle errors.
- `j15` JVM fundamentals: memory, GC and class loading: Explain where objects live, how garbage collection works, and read an OutOfMemoryError.

**Backend foundations**

- `b01` HTTP fundamentals for API developers: Use methods, status codes and headers correctly, and know what idempotent means.
- `b02` Spring core: IoC and dependency injection, and why: Explain what the Spring container does, and why constructor injection is the default.
- `b03` Spring Boot: starters, auto-configuration and profiles: Know what Boot does for you, and how to configure it per environment.
- `b04` REST controllers done properly: Build a clean REST controller with DTOs, correct status codes and pagination.
- `b05` Layered architecture: controller, service, repository: Put each kind of code in its layer, and know why the layers exist.
- `b06` Validation and global exception handling: Reject bad input early and return consistent error JSON.

**Data**

- `b07` SQL that backend interviews expect: Write joins and aggregates, and explain indexes and query plans.
- `b08` Transactions, isolation and @Transactional: Use transactions correctly in Spring, and know what isolation levels prevent.
- `b09` Spring Data JPA and Hibernate without surprises: Map entities and relationships, and avoid the N+1 problem.

**Security**

- `b10` Authentication: passwords, sessions and JWTs: Store passwords safely and choose between sessions and tokens.
- `b11` Authorization: roles, ownership and method security: Enforce who can do what, including "users can only see their own orders".

**Quality**

- `b12` Unit testing with JUnit 5 and Mockito: Write fast, focused tests for service logic.
- `b13` Integration testing: MockMvc, @DataJpaTest and Testcontainers: Test layers working together, against a real database.

**Production**

- `b14` Logging, debugging and tracing a request: Log useful facts, and find a bug from logs plus a debugger.
- `b15` Production backend practices: Know the checklist that separates a demo from a deployable service.
- `b16` Capstone: a production-style Spring Boot service: Put every lesson together in one small service you can show in interviews.

## Track 3: Python + AI/ML

Each lesson goes check (skip it if you already know it), why it matters, learn, code, practice, recap and note.


**Python**

- `a01` Python for a Java developer: Read and write idiomatic Python quickly, by mapping it to Java.
- `a02` Data structures and comprehensions: Use list, dict, set and tuple fluently, with comprehensions.
- `a03` Functions, classes and dataclasses: Write reusable functions and simple classes the way ML codebases do.
- `a04` Files, paths, JSON and CSV: Load and save datasets, configs and results reliably.
- `a05` Modules, packages and virtual environments: Structure a Python project and keep its dependencies reproducible.

**Data**

- `a06` NumPy: arrays, shapes and broadcasting: Think in arrays and shapes, the language of images and tensors.
- `a07` Pandas: tables of experiments and labels: Load, clean, group and summarize tabular data.
- `a08` Matplotlib: seeing your training: Plot learning curves, sample grids and confusion matrices.
- `a09` Statistics you actually use in ML: Use the statistics behind normalization, splits and reliable comparisons.

**Computer vision**

- `a10` Images as arrays: OpenCV basics: Load, convert, resize and crop images with OpenCV.
- `a11` Image processing and data augmentation: Apply filters and edges, and design augmentations that fit your task.

**Deep learning**

- `a12` Neural networks from first principles: Explain neurons, layers, activations and loss without hand-waving.
- `a13` Backpropagation and gradient descent: Understand how gradients flow, and what the optimizer and learning rate do.
- `a14` PyTorch tensors, autograd and devices: Work fluently with tensors, gradients and the GPU.
- `a15` The training loop: Dataset, DataLoader, optimizer: Write a clean, correct train and validate loop from memory.
- `a16` Evaluation metrics that tell the truth: Choose and compute the right metrics, and read a confusion matrix.
- `a17` Overfitting and regularization: Diagnose overfitting, and apply the right regularizer.

**CNN architectures**

- `a18` CNNs: convolution, pooling and receptive fields: Explain why convolutions suit images, and compute output shapes.
- `a19` VGG: depth with simple blocks: Explain VGG's design and why it was a turning point, and where it falls short.
- `a20` ResNet: residual connections (your paper's backbone): Explain residual learning precisely, and the structure of ResNet-18.
- `a21` EfficientNet: scaling networks deliberately: Explain compound scaling and when EfficientNet is the better backbone.

**Applications**

- `a22` Transfer learning: freeze, fine-tune, repeat: Choose between feature extraction and fine-tuning, and set learning rates properly.
- `a23` Scene classification, revisited end to end: Rebuild your paper's pipeline cleanly, and deepen it with error analysis.
- `a24` Object detection fundamentals: Explain boxes, IoU, NMS and the main detector families.
- `a25` Model inference: from checkpoint to fast predictions: Load a trained model and serve predictions correctly and quickly.
- `a26` Integrating AI into a backend (Python model, Java app): Expose the model as a service, and call it safely from Spring Boot.
- `a27` Capstone: ship your scene classifier as a product: Turn your research into a deployed, demo-able service with a clean README.

## Track 2: DSA in Java

The original 72 DSA lessons (ids unchanged, so progress carries over), reordered by topic. Every one of the 132 problems now has a brute-force step before the hints and the optimized solution. Solved problems are recorded with their date and come back for a re-solve.

- **Arrays and strings**: 7 lessons
- **Hashing and prefix sums**: 7 lessons
- **Two pointers**: 3 lessons
- **Sliding window**: 4 lessons
- **Binary search**: 7 lessons
- **Linked lists**: 3 lessons
- **Stacks and queues**: 4 lessons
- **Recursion**: 1 lessons
- **Backtracking**: 6 lessons
- **Trees and BSTs**: 8 lessons
- **Heaps and priority queues**: 3 lessons
- **Graphs**: 5 lessons
- **Greedy**: 2 lessons
- **Dynamic programming**: 7 lessons
- **Interview readiness (optional)**: 5 lessons

