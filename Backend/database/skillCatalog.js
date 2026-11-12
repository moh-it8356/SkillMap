/**
 * Centralized Skill Checklist Catalogue
 * Contains 5–10 curated, progressive learning milestones for every skill in SkillMap.
 */

const skillCatalog = [
  // ==================== WEB DEVELOPMENT ====================
  {
    id: "html-css",
    name: "HTML & CSS",
    category: "Web Dev",
    checklist: [
      { id: "html-semantic", text: "Understand and write semantic HTML5 elements", completed: false },
      { id: "html-forms", text: "Build accessible forms with client-side validation", completed: false },
      { id: "css-selectors", text: "Master CSS selectors, specificity, and the cascade", completed: false },
      { id: "css-box-model", text: "Understand the CSS box model, margins, and positioning", completed: false },
      { id: "css-flexbox", text: "Build complex responsive navigation and card layouts with Flexbox", completed: false },
      { id: "css-grid", text: "Create multi-dimensional grid layouts with CSS Grid", completed: false },
      { id: "css-responsive", text: "Implement media queries and mobile-first responsive design", completed: false },
      { id: "css-animations", text: "Create smooth UI transitions, keyframe animations, and transforms", completed: false }
    ]
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "Web Dev",
    checklist: [
      { id: "js-types-scope", text: "Understand data types, variables (let/const), and lexical scope", completed: false },
      { id: "js-dom", text: "Perform DOM selection, element creation, and event delegation", completed: false },
      { id: "js-functions", text: "Master closures, higher-order array methods (map, filter, reduce)", completed: false },
      { id: "js-es6", text: "Use ES6+ features (destructuring, spread/rest, arrow functions, modules)", completed: false },
      { id: "js-async", text: "Handle asynchronous JavaScript using Promises and async/await", completed: false },
      { id: "js-fetch-apis", text: "Integrate REST APIs using fetch() with robust error handling", completed: false },
      { id: "js-oop-prototypes", text: "Understand prototype inheritance, classes, and 'this' binding", completed: false },
      { id: "js-event-loop", text: "Understand the JavaScript Event Loop, microtasks, and macrotasks", completed: false }
    ]
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "Web Dev",
    checklist: [
      { id: "ts-primitives", text: "Configure tsconfig and use primitive type annotations", completed: false },
      { id: "ts-interfaces", text: "Define interfaces and type aliases for complex objects", completed: false },
      { id: "ts-unions", text: "Use union, intersection, and literal types with type narrowing", completed: false },
      { id: "ts-generics", text: "Write reusable generic functions, interfaces, and classes", completed: false },
      { id: "ts-utility-types", text: "Apply built-in utility types (Partial, Pick, Omit, Record)", completed: false },
      { id: "ts-react-node", text: "Type React component props, state, hooks, or Express handlers", completed: false },
      { id: "ts-strict", text: "Configure strict null checks and avoid 'any' with unknown/never", completed: false }
    ]
  },
  {
    id: "react-js",
    name: "React.js",
    category: "Web Dev",
    checklist: [
      { id: "react-jsx-components", text: "Create functional components with JSX and pass props", completed: false },
      { id: "react-state-events", text: "Manage local component state with useState and handle events", completed: false },
      { id: "react-effects", text: "Handle lifecycle events and side effects with useEffect", completed: false },
      { id: "react-lists-conditional", text: "Render lists with keys and implement conditional UI rendering", completed: false },
      { id: "react-forms-refs", text: "Build controlled form inputs and manage focus using useRef", completed: false },
      { id: "react-context", text: "Manage global shared application state with useContext", completed: false },
      { id: "react-custom-hooks", text: "Design and implement reusable custom React hooks", completed: false },
      { id: "react-performance", text: "Optimize rendering performance using useMemo, useCallback, and React.memo", completed: false }
    ]
  },
  {
    id: "angular",
    name: "Angular",
    category: "Web Dev",
    checklist: [
      { id: "ng-components", text: "Build components with templates, styles, and property/event bindings", completed: false },
      { id: "ng-directives", text: "Use built-in directives (*ngIf, *ngFor, ngClass) and create custom ones", completed: false },
      { id: "ng-services-di", text: "Create injectable services and utilize Dependency Injection", completed: false },
      { id: "ng-routing", text: "Configure route navigation, route params, and route guards", completed: false },
      { id: "ng-forms", text: "Build Reactive Forms with custom validators and form groups", completed: false },
      { id: "ng-rxjs", text: "Manage asynchronous data streams using RxJS Observables and operators", completed: false },
      { id: "ng-http", text: "Make HTTP requests with HttpClient and implement HTTP interceptors", completed: false }
    ]
  },
  {
    id: "vue-js",
    name: "Vue.js",
    category: "Web Dev",
    checklist: [
      { id: "vue-templates", text: "Use Vue template syntax, directives (v-if, v-for, v-bind, v-on)", completed: false },
      { id: "vue-reactivity", text: "Understand reactivity with ref, reactive, and computed properties", completed: false },
      { id: "vue-components", text: "Build single-file components with props, emits, and slots", completed: false },
      { id: "vue-router", text: "Configure client-side routing with Vue Router and navigation guards", completed: false },
      { id: "vue-pinia", text: "Manage global state using Pinia stores with state, getters, and actions", completed: false },
      { id: "vue-composition-api", text: "Write clean composables using the Composition API", completed: false }
    ]
  },
  {
    id: "node-js",
    name: "Node.js",
    category: "Web Dev",
    checklist: [
      { id: "node-runtime", text: "Understand the Node.js runtime, V8 engine, and event-driven architecture", completed: false },
      { id: "node-modules", text: "Work with CommonJS and ES Modules, package.json, and npm scripts", completed: false },
      { id: "node-fs-path", text: "Perform file system operations using fs/promises and the path module", completed: false },
      { id: "node-streams-buffers", text: "Handle binary data, Buffers, and readable/writable Streams", completed: false },
      { id: "node-events", text: "Use EventEmitter to build event-driven backend services", completed: false },
      { id: "node-http", text: "Create HTTP servers, parse headers, and manage request/response lifecycles", completed: false },
      { id: "node-error-handling", text: "Implement centralized asynchronous error handling and process safety", completed: false },
      { id: "node-security", text: "Secure environment variables, manage secrets, and prevent memory leaks", completed: false }
    ]
  },
  {
    id: "express-js",
    name: "Express.js",
    category: "Web Dev",
    checklist: [
      { id: "exp-setup", text: "Initialize Express application and configure basic routing", completed: false },
      { id: "exp-middleware", text: "Build custom middleware (logging, auth, request parsing)", completed: false },
      { id: "exp-router", text: "Organize large APIs using express.Router modular sub-routes", completed: false },
      { id: "exp-validation", text: "Validate and sanitize request bodies and params using express-validator", completed: false },
      { id: "exp-error-middleware", text: "Implement custom 404 and global 4-argument error handling middleware", completed: false },
      { id: "exp-cors-helmet", text: "Configure security headers with Helmet and configure CORS policies", completed: false },
      { id: "exp-auth-jwt", text: "Protect routes using JWT authentication middleware and token verification", completed: false }
    ]
  },
  {
    id: "next-js",
    name: "Next.js",
    category: "Web Dev",
    checklist: [
      { id: "next-app-router", text: "Understand App Router architecture, layouts, pages, and route groups", completed: false },
      { id: "next-server-components", text: "Distinguish between React Server Components (RSC) and Client Components", completed: false },
      { id: "next-data-fetching", text: "Implement server-side rendering (SSR) and static generation (SSG)", completed: false },
      { id: "next-api-routes", text: "Build Route Handlers and Server Actions for form submissions", completed: false },
      { id: "next-optimization", text: "Optimize images, fonts, and scripts using Next.js built-in components", completed: false },
      { id: "next-deployment", text: "Deploy Next.js apps to production environments with caching strategies", completed: false }
    ]
  },
  {
    id: "rest-apis",
    name: "REST APIs",
    category: "Web Dev",
    checklist: [
      { id: "rest-principles", text: "Understand REST architecture, statelessness, and resource URI design", completed: false },
      { id: "rest-methods", text: "Correctly use HTTP methods (GET, POST, PUT, PATCH, DELETE)", completed: false },
      { id: "rest-status-codes", text: "Return appropriate HTTP status codes (200, 201, 400, 401, 403, 404, 500)", completed: false },
      { id: "rest-crud", text: "Implement full CRUD operations on relational and document resources", completed: false },
      { id: "rest-pagination", text: "Design query-based pagination, sorting, and field filtering", completed: false },
      { id: "rest-rate-limiting", text: "Implement API rate limiting and throttling to prevent abuse", completed: false },
      { id: "rest-documentation", text: "Document APIs with OpenAPI/Swagger specifications and test via Postman", completed: false }
    ]
  },
  {
    id: "graphql",
    name: "GraphQL",
    category: "Web Dev",
    checklist: [
      { id: "gql-schema", text: "Define GraphQL schemas using types, queries, and mutations", completed: false },
      { id: "gql-resolvers", text: "Write resolver functions to fetch data from databases or REST APIs", completed: false },
      { id: "gql-variables", text: "Execute queries with arguments, variables, and fragments", completed: false },
      { id: "gql-dataloader", text: "Solve N+1 query performance problems using DataLoader batching", completed: false },
      { id: "gql-subscriptions", text: "Implement real-time updates via GraphQL Subscriptions with WebSockets", completed: false },
      { id: "gql-apollo", text: "Integrate Apollo Client/Server with caching and optimistic UI updates", completed: false }
    ]
  },
  {
    id: "tailwind-css",
    name: "Tailwind CSS",
    category: "Web Dev",
    checklist: [
      { id: "tw-setup", text: "Configure Tailwind CSS via PostCSS, CLI, or framework bundler", completed: false },
      { id: "tw-utility-classes", text: "Style layouts rapidly using utility classes (flex, grid, spacing, typography)", completed: false },
      { id: "tw-responsive-variants", text: "Implement responsive variants (sm, md, lg, xl) and pseudo-classes (hover, focus)", completed: false },
      { id: "tw-dark-mode", text: "Configure dark mode switching using class or media strategies", completed: false },
      { id: "tw-custom-theme", text: "Extend theme colors, fonts, spacing, and animations in tailwind.config.js", completed: false },
      { id: "tw-components-reusability", text: "Extract reusable components without bloating HTML using @apply or components", completed: false }
    ]
  },
  {
    id: "bootstrap",
    name: "Bootstrap",
    category: "Web Dev",
    checklist: [
      { id: "bs-grid", text: "Master the 12-column responsive grid system, containers, and breakpoints", completed: false },
      { id: "bs-typography", text: "Apply typography, spacing utilities (m-, p-), and contextual color classes", completed: false },
      { id: "bs-components", text: "Build navigation bars, cards, modals, dropdowns, and alerts", completed: false },
      { id: "bs-forms", text: "Create accessible form controls, input groups, and validation styling", completed: false },
      { id: "bs-customization", text: "Customize Bootstrap Sass variables to create unique design themes", completed: false }
    ]
  },

  // ==================== DATA / AI / ML ====================
  {
    id: "python",
    name: "Python",
    category: "Data / AI",
    checklist: [
      { id: "py-basics", text: "Master core data structures (lists, tuples, dictionaries, sets)", completed: false },
      { id: "py-control-flow", text: "Use conditionals, loops, list comprehensions, and generators", completed: false },
      { id: "py-functions", text: "Write clean functions with *args, **kwargs, docstrings, and type hints", completed: false },
      { id: "py-oop", text: "Implement object-oriented programming with classes, inheritance, and dunder methods", completed: false },
      { id: "py-io-exceptions", text: "Perform file I/O operations and handle exceptions with try/except/finally", completed: false },
      { id: "py-modules-env", text: "Manage virtual environments (venv) and external packages with pip", completed: false },
      { id: "py-concurrency", text: "Understand multi-threading, multiprocessing, and asyncio basics", completed: false },
      { id: "py-packaging", text: "Structure modular Python projects with unit tests (pytest)", completed: false }
    ]
  },
  {
    id: "r-programming",
    name: "R Programming",
    category: "Data / AI",
    checklist: [
      { id: "r-vectors", text: "Work with basic data types, vectors, matrices, and factors", completed: false },
      { id: "r-data-frames", text: "Manipulate DataFrames and perform indexing and subsetting", completed: false },
      { id: "r-tidyverse", text: "Perform data wrangling using dplyr (select, filter, mutate, summarize)", completed: false },
      { id: "r-ggplot2", text: "Create publication-quality statistical charts using ggplot2", completed: false },
      { id: "r-statistics", text: "Perform hypothesis testing (t-tests, ANOVA) and linear regression", completed: false },
      { id: "r-markdown", text: "Produce reproducible dynamic research reports using R Markdown", completed: false }
    ]
  },
  {
    id: "sql",
    name: "SQL",
    category: "Data / AI",
    checklist: [
      { id: "sql-ddl-dml", text: "Write DDL (CREATE, ALTER) and DML (INSERT, UPDATE, DELETE) statements", completed: false },
      { id: "sql-queries", text: "Write basic SELECT queries with WHERE, ORDER BY, LIMIT, and aliases", completed: false },
      { id: "sql-joins", text: "Perform INNER JOIN, LEFT JOIN, RIGHT JOIN, and FULL OUTER JOINs", completed: false },
      { id: "sql-aggregation", text: "Aggregate data using GROUP BY, HAVING, COUNT, SUM, AVG, and MIN/MAX", completed: false },
      { id: "sql-subqueries", text: "Write correlated subqueries and Common Table Expressions (WITH / CTE)", completed: false },
      { id: "sql-window", text: "Apply window functions (ROW_NUMBER, RANK, DENSE_RANK, PARTITION BY)", completed: false },
      { id: "sql-indexes", text: "Design primary keys, foreign keys, unique constraints, and B-Tree indexes", completed: false },
      { id: "sql-transactions", text: "Manage ACID transactions using BEGIN, COMMIT, and ROLLBACK", completed: false }
    ]
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "Data / AI",
    checklist: [
      { id: "mongo-crud", text: "Perform CRUD operations using MongoDB shell and query operators", completed: false },
      { id: "mongo-schema", text: "Design flexible document schemas (embedding vs referencing)", completed: false },
      { id: "mongo-aggregation", text: "Build aggregation pipelines ($match, $group, $project, $lookup, $unwind)", completed: false },
      { id: "mongo-indexes", text: "Create single-field, compound, text, and TTL indexes for query performance", completed: false },
      { id: "mongo-mongoose", text: "Define Mongoose schemas, models, validation, and pre/post middleware", completed: false },
      { id: "mongo-transactions", text: "Implement multi-document transactions and connection pool tuning", completed: false }
    ]
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    category: "Data / AI",
    checklist: [
      { id: "pg-data-types", text: "Utilize advanced data types (JSONB, UUID, Arrays, Timestamps)", completed: false },
      { id: "pg-constraints", text: "Enforce integrity with foreign keys, check constraints, and cascading rules", completed: false },
      { id: "pg-indexing", text: "Optimize query execution with EXPLAIN ANALYZE, B-Tree, and GIN indexes", completed: false },
      { id: "pg-jsonb-queries", text: "Query and index semi-structured JSONB documents within relational tables", completed: false },
      { id: "pg-triggers", text: "Write stored procedures, PL/pgSQL functions, and database triggers", completed: false },
      { id: "pg-performance", text: "Tune connection pooling (PgBouncer), vacuuming, and transaction isolation", completed: false }
    ]
  },
  {
    id: "machine-learning",
    name: "Machine Learning",
    category: "Data / AI",
    checklist: [
      { id: "ml-preprocessing", text: "Handle missing values, categorical encoding, and feature scaling", completed: false },
      { id: "ml-supervised-reg", text: "Train and evaluate linear and polynomial regression models", completed: false },
      { id: "ml-supervised-cls", text: "Implement classification algorithms (Logistic Regression, Decision Trees, SVM)", completed: false },
      { id: "ml-ensemble", text: "Train ensemble models (Random Forest, Gradient Boosting, XGBoost)", completed: false },
      { id: "ml-evaluation", text: "Evaluate models with precision, recall, F1-score, ROC-AUC, and confusion matrix", completed: false },
      { id: "ml-cross-validation", text: "Perform k-fold cross-validation and hyperparameter tuning (Grid/Random Search)", completed: false },
      { id: "ml-unsupervised", text: "Apply unsupervised clustering (K-Means, DBSCAN) and PCA dimensionality reduction", completed: false }
    ]
  },
  {
    id: "deep-learning",
    name: "Deep Learning",
    category: "Data / AI",
    checklist: [
      { id: "dl-ann-basics", text: "Understand perceptrons, activation functions (ReLU, Sigmoid), and forward pass", completed: false },
      { id: "dl-backprop", text: "Understand loss functions, gradient descent, and backpropagation", completed: false },
      { id: "dl-cnn", text: "Build Convolutional Neural Networks (CNNs) for image classification", completed: false },
      { id: "dl-rnn", text: "Build Recurrent Neural Networks (RNNs, LSTMs, GRUs) for sequential data", completed: false },
      { id: "dl-regularization", text: "Prevent overfitting with Dropout, Batch Normalization, and Early Stopping", completed: false },
      { id: "dl-transfer-learning", text: "Apply transfer learning using pretrained foundational models", completed: false }
    ]
  },
  {
    id: "data-analysis",
    name: "Data Analysis",
    category: "Data / AI",
    checklist: [
      { id: "da-eda", text: "Formulate business hypotheses and perform Exploratory Data Analysis (EDA)", completed: false },
      { id: "da-cleaning", text: "Cleanse dirty data, remove duplicates, and detect outliers", completed: false },
      { id: "da-summary", text: "Compute summary statistics, distributions, and variance metrics", completed: false },
      { id: "da-visualization", text: "Create insightful visualizations using Matplotlib, Seaborn, or Plotly", completed: false },
      { id: "da-correlations", text: "Analyze correlation matrices and feature dependencies", completed: false },
      { id: "da-reporting", text: "Communicate analytical findings through executive dashboards and reports", completed: false }
    ]
  },
  {
    id: "pandas",
    name: "Pandas",
    category: "Data / AI",
    checklist: [
      { id: "pd-series-df", text: "Create and manipulate Pandas Series and DataFrames", completed: false },
      { id: "pd-indexing", text: "Filter and slice data using .loc, .iloc, and boolean masking", completed: false },
      { id: "pd-cleaning", text: "Handle missing values (.dropna, .fillna) and perform type conversions", completed: false },
      { id: "pd-groupby", text: "Perform complex group operations with .groupby, .agg, and .transform", completed: false },
      { id: "pd-merging", text: "Combine datasets with pd.merge, pd.concat, and join operations", completed: false },
      { id: "pd-datetime", text: "Parse and resample time-series data with DateTimeIndex", completed: false },
      { id: "pd-export", text: "Read and write data across CSV, JSON, Parquet, and SQL formats", completed: false }
    ]
  },
  {
    id: "numpy",
    name: "NumPy",
    category: "Data / AI",
    checklist: [
      { id: "np-arrays", text: "Create 1D, 2D, and N-dimensional ndarrays with specific dtypes", completed: false },
      { id: "np-vectorization", text: "Perform vectorized arithmetic operations and element-wise functions", completed: false },
      { id: "np-broadcasting", text: "Understand and utilize NumPy array broadcasting rules", completed: false },
      { id: "np-indexing", text: "Use advanced slicing, integer indexing, and boolean masking", completed: false },
      { id: "np-linear-algebra", text: "Perform matrix multiplications, dot products, transpositions, and inversions", completed: false },
      { id: "np-random", text: "Generate synthetic random distributions and seed pseudo-random numbers", completed: false }
    ]
  },
  {
    id: "tensorflow",
    name: "TensorFlow",
    category: "Data / AI",
    checklist: [
      { id: "tf-tensors", text: "Understand Tensors, computational graphs, and basic tensor math", completed: false },
      { id: "tf-keras-sequential", text: "Build neural network architectures using tf.keras.Sequential", completed: false },
      { id: "tf-functional-api", text: "Construct multi-input / multi-output models using the Keras Functional API", completed: false },
      { id: "tf-compile-fit", text: "Compile models with optimizers, loss functions, and fit on datasets", completed: false },
      { id: "tf-callbacks", text: "Implement callbacks (ModelCheckpoint, EarlyStopping, TensorBoard)", completed: false },
      { id: "tf-deployment", text: "Save and load SavedModel formats and prepare for TensorFlow Lite / Serving", completed: false }
    ]
  },
  {
    id: "pytorch",
    name: "PyTorch",
    category: "Data / AI",
    checklist: [
      { id: "pt-tensors-autograd", text: "Work with PyTorch Tensors on CPU/GPU and automatic differentiation (Autograd)", completed: false },
      { id: "pt-nn-module", text: "Build modular custom neural networks by subclassing nn.Module", completed: false },
      { id: "pt-training-loop", text: "Write explicit forward pass, loss calculation, backward(), and optimizer step loops", completed: false },
      { id: "pt-data-loader", text: "Create custom Dataset classes and batched DataLoaders with shuffle", completed: false },
      { id: "pt-gpu", text: "Manage device memory allocation (cuda(), to(device)) effectively", completed: false },
      { id: "pt-save-load", text: "Save and load model state_dict checkpoints for inference and fine-tuning", completed: false }
    ]
  },
  {
    id: "nlp",
    name: "NLP",
    category: "Data / AI",
    checklist: [
      { id: "nlp-preprocessing", text: "Perform text tokenization, lowercasing, stop-word removal, and lemmatization", completed: false },
      { id: "nlp-vectorization", text: "Convert text to vectors using Bag-of-Words and TF-IDF representations", completed: false },
      { id: "nlp-embeddings", text: "Understand word embeddings (Word2Vec, GloVe, FastText)", completed: false },
      { id: "nlp-transformers", text: "Understand self-attention mechanisms and Transformer architecture", completed: false },
      { id: "nlp-huggingface", text: "Fine-tune pretrained HuggingFace models (BERT, RoBERTa) for classification", completed: false },
      { id: "nlp-generation", text: "Implement prompt engineering and text generation with Large Language Models (LLMs)", completed: false }
    ]
  },
  {
    id: "computer-vision",
    name: "Computer Vision",
    category: "Data / AI",
    checklist: [
      { id: "cv-opencv-basics", text: "Read, display, crop, resize, and color-convert images using OpenCV", completed: false },
      { id: "cv-filtering", text: "Apply Gaussian blur, Sobel edge detection, and Canny edge algorithms", completed: false },
      { id: "cv-contours", text: "Find and draw object contours and compute bounding rectangles", completed: false },
      { id: "cv-classification", text: "Train deep CNN architectures for multi-class image classification", completed: false },
      { id: "cv-detection", text: "Understand object detection architectures (YOLO, Faster R-CNN)", completed: false },
      { id: "cv-augmentation", text: "Apply image augmentation techniques (flips, rotations, scaling) to improve generalization", completed: false }
    ]
  },
  {
    id: "statistics",
    name: "Statistics",
    category: "Data / AI",
    checklist: [
      { id: "stat-descriptive", text: "Calculate mean, median, mode, standard deviation, and interquartile range", completed: false },
      { id: "stat-distributions", text: "Understand probability distributions (Normal, Binomial, Poisson, Uniform)", completed: false },
      { id: "stat-clt", text: "Apply the Central Limit Theorem and calculate confidence intervals", completed: false },
      { id: "stat-hypothesis", text: "Formulate null/alternative hypotheses and interpret p-values and alpha levels", completed: false },
      { id: "stat-tests", text: "Perform two-sample t-tests, Chi-Square independence tests, and ANOVA", completed: false },
      { id: "stat-regression", text: "Interpret linear regression coefficients, R-squared values, and residuals", completed: false }
    ]
  },
  {
    id: "power-bi",
    name: "Power BI",
    category: "Data / AI",
    checklist: [
      { id: "pbi-powerquery", text: "Extract and transform heterogeneous data sources in Power Query Editor", completed: false },
      { id: "pbi-data-modeling", text: "Design star schema data models and manage active/inactive relationships", completed: false },
      { id: "pbi-dax-basics", text: "Write DAX calculated columns and explicit measures (SUM, COUNTROWS)", completed: false },
      { id: "pbi-dax-advanced", text: "Use advanced DAX functions (CALCULATE, FILTER, ALL, RELATED)", completed: false },
      { id: "pbi-visuals", text: "Design interactive visual dashboards with slicers, tooltips, and drill-downs", completed: false },
      { id: "pbi-service", text: "Publish reports to Power BI Service and configure scheduled data refreshes", completed: false }
    ]
  },
  {
    id: "tableau",
    name: "Tableau",
    category: "Data / AI",
    checklist: [
      { id: "tab-connections", text: "Connect to file and database sources and manage live vs extract connections", completed: false },
      { id: "tab-charts", text: "Build basic visual charts (bar, line, scatter, heatmaps, maps)", completed: false },
      { id: "tab-calculations", text: "Create basic calculated fields, string manipulations, and conditional logic", completed: false },
      { id: "tab-lod", text: "Write Level of Detail (LOD) expressions (FIXED, INCLUDE, EXCLUDE)", completed: false },
      { id: "tab-dashboards", text: "Assemble interactive dashboards with filters, parameters, and action links", completed: false },
      { id: "tab-publishing", text: "Publish workbooks to Tableau Cloud/Server with permission governance", completed: false }
    ]
  },
  {
    id: "apache-spark",
    name: "Apache Spark",
    category: "Data / AI",
    checklist: [
      { id: "spark-architecture", text: "Understand Spark cluster architecture (Driver, Executors, Worker nodes)", completed: false },
      { id: "spark-pyspark", text: "Initialize SparkSession and execute PySpark transformations and actions", completed: false },
      { id: "spark-dataframes", text: "Perform distributed operations on DataFrames with filtering and aggregations", completed: false },
      { id: "spark-sql", text: "Query distributed datasets using Spark SQL and temporary views", completed: false },
      { id: "spark-partitioning", text: "Optimize data shuffling, repartitioning, and coalesce operations", completed: false },
      { id: "spark-streaming", text: "Process real-time streaming data using Spark Structured Streaming", completed: false }
    ]
  },
  {
    id: "excel",
    name: "Excel",
    category: "Data / AI",
    checklist: [
      { id: "xl-functions", text: "Master essential formulas (SUM, AVERAGE, COUNTIF, SUMIFS)", completed: false },
      { id: "xl-lookups", text: "Perform robust lookups using VLOOKUP, INDEX/MATCH, and XLOOKUP", completed: false },
      { id: "xl-pivot", text: "Build dynamic Pivot Tables and Pivot Charts to summarize datasets", completed: false },
      { id: "xl-cleaning", text: "Clean data with Text-to-Columns, Flash Fill, and Remove Duplicates", completed: false },
      { id: "xl-conditional", text: "Apply conditional formatting to highlight KPI trends and anomalies", completed: false },
      { id: "xl-automation", text: "Automate repetitive data workflows using Power Query or simple VBA macros", completed: false }
    ]
  },

  // ==================== TOOLS & DEVOPS ====================
  {
    id: "git-github",
    name: "Git & GitHub",
    category: "Tools & DevOps",
    checklist: [
      { id: "git-init-commit", text: "Initialize repositories, stage changes, and make descriptive commits", completed: false },
      { id: "git-branching", text: "Create, switch, and delete branches for feature-driven workflows", completed: false },
      { id: "git-merging-rebase", text: "Merge branches and resolve merge conflicts cleanly", completed: false },
      { id: "git-remotes", text: "Configure remotes and synchronize code with git push, pull, and fetch", completed: false },
      { id: "git-pull-requests", text: "Open pull requests, write PR descriptions, and participate in code reviews", completed: false },
      { id: "git-advanced", text: "Use git stash, git cherry-pick, and interactive git rebase", completed: false },
      { id: "git-undo", text: "Safely revert changes using git restore, git reset, and git revert", completed: false },
      { id: "git-github-actions", text: "Set up repository protection rules and basic GitHub Actions automation", completed: false }
    ]
  },
  {
    id: "docker",
    name: "Docker",
    category: "Tools & DevOps",
    checklist: [
      { id: "dkr-containers-images", text: "Understand the difference between containers and images", completed: false },
      { id: "dkr-commands", text: "Manage containers with run, ps, stop, exec, and rm commands", completed: false },
      { id: "dkr-dockerfile", text: "Write efficient Dockerfiles using minimal base images and layer caching", completed: false },
      { id: "dkr-ports-volumes", text: "Bind host ports and persist data using named volumes and bind mounts", completed: false },
      { id: "dkr-networking", text: "Connect multi-container setups using custom bridge networks", completed: false },
      { id: "dkr-compose", text: "Orchestrate multi-service environments with docker-compose.yml", completed: false },
      { id: "dkr-registry", text: "Build, tag, and push container images to Docker Hub or private registries", completed: false }
    ]
  },
  {
    id: "kubernetes",
    name: "Kubernetes",
    category: "Tools & DevOps",
    checklist: [
      { id: "k8s-architecture", text: "Understand control plane components (API server, etcd, scheduler, kubelet)", completed: false },
      { id: "k8s-pods-deployments", text: "Write YAML manifests for Pods and Deployments with replicas", completed: false },
      { id: "k8s-services", text: "Expose workloads using ClusterIP, NodePort, and LoadBalancer Services", completed: false },
      { id: "k8s-ingress", text: "Configure Ingress controllers and routing rules for HTTP traffic", completed: false },
      { id: "k8s-config-secrets", text: "Manage application configuration with ConfigMaps and Secrets", completed: false },
      { id: "k8s-storage", text: "Provision storage with PersistentVolumes and PersistentVolumeClaims", completed: false },
      { id: "k8s-helm", text: "Package and deploy applications using Helm charts", completed: false }
    ]
  },
  {
    id: "aws",
    name: "AWS",
    category: "Tools & DevOps",
    checklist: [
      { id: "aws-iam", text: "Configure IAM users, groups, roles, and least-privilege security policies", completed: false },
      { id: "aws-ec2", text: "Launch and configure EC2 instances, security groups, and SSH access", completed: false },
      { id: "aws-s3", text: "Manage S3 buckets, object storage, versioning, and bucket policies", completed: false },
      { id: "aws-vpc", text: "Understand VPC networking, subnets, route tables, and Internet Gateways", completed: false },
      { id: "aws-rds", text: "Provision managed relational databases with AWS RDS and configure backups", completed: false },
      { id: "aws-lambda", text: "Deploy serverless functions with AWS Lambda and API Gateway triggers", completed: false },
      { id: "aws-cloudwatch", text: "Monitor infrastructure metrics, set alarms, and inspect CloudWatch logs", completed: false }
    ]
  },
  {
    id: "azure",
    name: "Azure",
    category: "Tools & DevOps",
    checklist: [
      { id: "az-portal-cli", text: "Navigate Azure Portal and execute basic Azure CLI / PowerShell commands", completed: false },
      { id: "az-vms", text: "Deploy Azure Virtual Machines, network security groups, and virtual networks", completed: false },
      { id: "az-blob", text: "Store unstructured data in Azure Blob Storage with access tiers", completed: false },
      { id: "az-app-service", text: "Host web applications using Azure App Service with custom domains", completed: false },
      { id: "az-entra-id", text: "Manage identities and role-based access control (RBAC) with Microsoft Entra ID", completed: false },
      { id: "az-functions", text: "Build event-driven serverless workloads with Azure Functions", completed: false }
    ]
  },
  {
    id: "gcp",
    name: "GCP",
    category: "Tools & DevOps",
    checklist: [
      { id: "gcp-projects-iam", text: "Manage GCP projects, service accounts, and IAM roles using gcloud CLI", completed: false },
      { id: "gcp-compute-engine", text: "Provision Compute Engine virtual machines and configure VPC firewall rules", completed: false },
      { id: "gcp-cloud-storage", text: "Upload and secure object data in Google Cloud Storage (GCS) buckets", completed: false },
      { id: "gcp-cloud-run", text: "Deploy containerized applications to serverless Google Cloud Run", completed: false },
      { id: "gcp-bigquery", text: "Analyze massive enterprise datasets with serverless Google BigQuery", completed: false }
    ]
  },
  {
    id: "linux",
    name: "Linux",
    category: "Tools & DevOps",
    checklist: [
      { id: "linux-navigation", text: "Navigate directories and inspect files (cd, ls, pwd, cat, less, head, tail)", completed: false },
      { id: "linux-manipulation", text: "Manipulate files and directories (mkdir, cp, mv, rm, touch, ln)", completed: false },
      { id: "linux-permissions", text: "Manage file permissions and ownership with chmod and chown", completed: false },
      { id: "linux-processes", text: "Monitor and manage processes (ps, top, htop, kill, pkill, bg, fg)", completed: false },
      { id: "linux-text-processing", text: "Filter text using pipes, grep, sed, awk, sort, and uniq", completed: false },
      { id: "linux-networking-cli", text: "Check network connectivity and ports (curl, ping, netstat, ss, traceroute)", completed: false },
      { id: "linux-package-management", text: "Install and update software packages (apt / yum / pacman)", completed: false },
      { id: "linux-bash-scripting", text: "Write Bash shell scripts with variables, loops, and conditional logic", completed: false }
    ]
  },
  {
    id: "ci-cd",
    name: "CI/CD",
    category: "Tools & DevOps",
    checklist: [
      { id: "cicd-fundamentals", text: "Understand continuous integration vs continuous deployment concepts", completed: false },
      { id: "cicd-pipelines", text: "Design automated build and test pipelines triggered by code commits", completed: false },
      { id: "cicd-github-actions", text: "Write GitHub Actions workflow YAML files with jobs, steps, and matrices", completed: false },
      { id: "cicd-secrets", text: "Securely inject deployment secrets and environment variables", completed: false },
      { id: "cicd-test-automation", text: "Run unit and integration test suites automatically before merging", completed: false },
      { id: "cicd-deployment-strategies", text: "Implement zero-downtime deployment strategies (blue-green or rolling)", completed: false }
    ]
  },
  {
    id: "jenkins",
    name: "Jenkins",
    category: "Tools & DevOps",
    checklist: [
      { id: "jenkins-setup", text: "Install and configure Jenkins master and agent nodes", completed: false },
      { id: "jenkins-freestyle", text: "Create freestyle build jobs with source code triggers and build steps", completed: false },
      { id: "jenkins-pipeline", text: "Write declarative Jenkinsfiles defining stages, steps, and post actions", completed: false },
      { id: "jenkins-plugins", text: "Install and manage essential plugins (Git, Docker, Credentials)", completed: false },
      { id: "jenkins-integration", text: "Integrate Jenkins with GitHub webhooks for automated pull request checks", completed: false }
    ]
  },
  {
    id: "terraform",
    name: "Terraform",
    category: "Tools & DevOps",
    checklist: [
      { id: "tf-iac-basics", text: "Understand Infrastructure as Code (IaC) principles and Terraform workflow", completed: false },
      { id: "tf-hcl-syntax", text: "Write HCL configuration files using providers, resources, and data sources", completed: false },
      { id: "tf-commands", text: "Execute terraform init, plan, apply, and destroy with confidence", completed: false },
      { id: "tf-variables-outputs", text: "Parameterize infrastructure with input variables, locals, and outputs", completed: false },
      { id: "tf-state-management", text: "Manage remote state locking with S3 buckets and DynamoDB", completed: false },
      { id: "tf-modules", text: "Build reusable, version-controlled custom Terraform modules", completed: false }
    ]
  },
  {
    id: "ansible",
    name: "Ansible",
    category: "Tools & DevOps",
    checklist: [
      { id: "ans-inventory", text: "Configure host inventory files and test connectivity via ping module", completed: false },
      { id: "ans-ad-hoc", text: "Run ad-hoc Ansible CLI commands across remote target servers", completed: false },
      { id: "ans-playbooks", text: "Write YAML playbooks with tasks, modules (apt, copy, service), and handlers", completed: false },
      { id: "ans-variables", text: "Use play variables, facts, and Jinja2 templates for dynamic configs", completed: false },
      { id: "ans-roles", text: "Organize large automation suites into reusable Ansible Roles", completed: false }
    ]
  },
  {
    id: "nginx",
    name: "Nginx",
    category: "Tools & DevOps",
    checklist: [
      { id: "ngx-installation", text: "Install Nginx and manage systemd service states (start, reload, stop)", completed: false },
      { id: "ngx-static-hosting", text: "Configure virtual server blocks to serve static HTML/CSS/JS web assets", completed: false },
      { id: "ngx-reverse-proxy", text: "Configure reverse proxy routing to upstream Node/Express application servers", completed: false },
      { id: "ngx-load-balancing", text: "Implement load balancing algorithms (round-robin, least_conn, ip_hash)", completed: false },
      { id: "ngx-ssl-tls", text: "Install and configure Let's Encrypt SSL/TLS certificates with Certbot", completed: false },
      { id: "ngx-gzip-cache", text: "Optimize web throughput with Gzip compression and client caching headers", completed: false }
    ]
  },
  {
    id: "vs-code",
    name: "VS Code",
    category: "Tools & DevOps",
    checklist: [
      { id: "vsc-navigation", text: "Master keybindings, Command Palette (Ctrl+Shift+P), and quick open", completed: false },
      { id: "vsc-extensions", text: "Configure extensions for linting (ESLint), formatting (Prettier), and themes", completed: false },
      { id: "vsc-integrated-git", text: "Stage, commit, branch, and resolve conflicts via the integrated source control GUI", completed: false },
      { id: "vsc-debugging", text: "Set breakpoints, inspect variables, and configure launch.json for Node/Python", completed: false },
      { id: "vsc-settings-sync", text: "Customize settings.json, keybindings, and synchronize across workstations", completed: false }
    ]
  },
  {
    id: "postman",
    name: "Postman",
    category: "Tools & DevOps",
    checklist: [
      { id: "post-requests", text: "Construct GET, POST, PUT, DELETE requests with headers, params, and body", completed: false },
      { id: "post-collections", text: "Organize API endpoints into logical collections and folders", completed: false },
      { id: "post-environments", text: "Manage local, staging, and production environment variables dynamically", completed: false },
      { id: "post-tests", text: "Write automated JavaScript test scripts to validate status codes and JSON response bodies", completed: false },
      { id: "post-mock-servers", text: "Create mock servers and publish interactive API documentation", completed: false }
    ]
  },

  // ==================== PROGRAMMING LANGUAGES ====================
  {
    id: "java",
    name: "Java",
    category: "Languages",
    checklist: [
      { id: "java-syntax", text: "Understand Java primitive data types, variables, loops, and conditionals", completed: false },
      { id: "java-oop-core", text: "Master classes, objects, constructors, encapsulation, and access modifiers", completed: false },
      { id: "java-inheritance-poly", text: "Implement inheritance, method overriding/overloading, and abstract classes", completed: false },
      { id: "java-interfaces", text: "Define and implement interfaces and default/static interface methods", completed: false },
      { id: "java-collections", text: "Use Collections framework (ArrayList, LinkedList, HashMap, HashSet)", completed: false },
      { id: "java-exceptions", text: "Handle checked and unchecked exceptions with try-catch-finally and custom exceptions", completed: false },
      { id: "java-streams-lambdas", text: "Process data fluently with Java 8+ Lambdas, Functional Interfaces, and Streams", completed: false },
      { id: "java-multithreading", text: "Understand Thread lifecycle, Runnable, synchronized blocks, and ExecutorService", completed: false }
    ]
  },
  {
    id: "cpp",
    name: "C++",
    category: "Languages",
    checklist: [
      { id: "cpp-basics", text: "Master primitive types, operators, flow control, and functions", completed: false },
      { id: "cpp-pointers-refs", text: "Understand memory addresses, raw pointers, pointer arithmetic, and references", completed: false },
      { id: "cpp-dynamic-memory", text: "Allocate and deallocate dynamic heap memory using new and delete", completed: false },
      { id: "cpp-classes-raii", text: "Design classes with constructors, destructors, copy/move semantics, and RAII", completed: false },
      { id: "cpp-stl-containers", text: "Use STL containers (vector, list, map, unordered_map, set)", completed: false },
      { id: "cpp-smart-pointers", text: "Prevent memory leaks with smart pointers (std::unique_ptr, std::shared_ptr)", completed: false },
      { id: "cpp-templates", text: "Write generic template functions and template classes", completed: false }
    ]
  },
  {
    id: "csharp",
    name: "C#",
    category: "Languages",
    checklist: [
      { id: "cs-syntax", text: "Master C# language syntax, value vs reference types, and nullable types", completed: false },
      { id: "cs-oop", text: "Implement OOP with auto-properties, inheritance, interfaces, and polymorphism", completed: false },
      { id: "cs-generics-collections", text: "Work with List<T>, Dictionary<TKey, TValue>, and generic constraints", completed: false },
      { id: "cs-linq", text: "Query in-memory and database collections with LINQ method syntax", completed: false },
      { id: "cs-async", text: "Write responsive asynchronous code using async, await, and Task<T>", completed: false },
      { id: "cs-dotnet-core", text: "Build RESTful APIs or console applications using .NET Core / .NET 8", completed: false }
    ]
  },
  {
    id: "go",
    name: "Go",
    category: "Languages",
    checklist: [
      { id: "go-syntax", text: "Understand packages, exported identifiers, types, and functions with multiple returns", completed: false },
      { id: "go-structs-slices", text: "Work with arrays, slices, maps, structs, and pointer receivers", completed: false },
      { id: "go-interfaces", text: "Implement implicit interfaces and type assertions with switch", completed: false },
      { id: "go-goroutines", text: "Spawn lightweight concurrent tasks using goroutines (go keyword)", completed: false },
      { id: "go-channels", text: "Coordinate concurrent workflows using buffered and unbuffered channels", completed: false },
      { id: "go-error-handling", text: "Follow Go idioms for explicit error return values and custom error types", completed: false }
    ]
  },
  {
    id: "rust",
    name: "Rust",
    category: "Languages",
    checklist: [
      { id: "rs-cargo", text: "Create and compile Rust projects with Cargo.toml and crates", completed: false },
      { id: "rs-ownership", text: "Master ownership rules, move semantics, and the drop mechanism", completed: false },
      { id: "rs-borrowing", text: "Understand mutable vs immutable borrowing and lifetime annotations", completed: false },
      { id: "rs-enums-pattern", text: "Work with Enums, Option<T>, Result<T, E>, and match patterns", completed: false },
      { id: "rs-structs-traits", text: "Define structs and implement Traits for shared polymorphic behavior", completed: false },
      { id: "rs-error-handling", text: "Propagate errors idiomatic using the ? operator and custom error types", completed: false }
    ]
  },
  {
    id: "php",
    name: "PHP",
    category: "Languages",
    checklist: [
      { id: "php-syntax", text: "Understand PHP syntax, superglobals ($_GET, $_POST, $_SESSION), and arrays", completed: false },
      { id: "php-oop", text: "Build object-oriented architectures with classes, traits, and interfaces", completed: false },
      { id: "php-pdo", text: "Execute secure parameterized database queries using PDO", completed: false },
      { id: "php-composer", text: "Manage third-party dependencies and autoloading with Composer", completed: false },
      { id: "php-laravel-basics", text: "Build REST APIs or web applications using modern Laravel architecture", completed: false }
    ]
  },
  {
    id: "ruby",
    name: "Ruby",
    category: "Languages",
    checklist: [
      { id: "rb-basics", text: "Understand Ruby dynamic typing, symbols, blocks, and iterators", completed: false },
      { id: "rb-oop", text: "Design clean classes, mixin Modules, and master attr_accessor encapsulation", completed: false },
      { id: "rb-gems", text: "Manage project gems and dependencies with Bundler and Gemfile", completed: false },
      { id: "rb-rails-mvc", text: "Build database-backed web applications using Ruby on Rails MVC", completed: false },
      { id: "rb-active-record", text: "Write ActiveRecord queries, migrations, and model associations", completed: false }
    ]
  },
  {
    id: "swift",
    name: "Swift",
    category: "Languages",
    checklist: [
      { id: "sw-basics", text: "Master Swift syntax, let/var, optionals, and optional binding (if let / guard let)", completed: false },
      { id: "sw-structs-classes", text: "Understand value types (structs, enums) vs reference types (classes)", completed: false },
      { id: "sw-protocols", text: "Write protocol-oriented Swift with protocols, extensions, and generics", completed: false },
      { id: "sw-closures", text: "Use closures, trailing closure syntax, and escaping vs non-escaping closures", completed: false },
      { id: "sw-concurrency", text: "Write modern asynchronous Swift code using async/await and Actors", completed: false }
    ]
  },
  {
    id: "kotlin",
    name: "Kotlin",
    category: "Languages",
    checklist: [
      { id: "kt-syntax", text: "Master Kotlin null-safety (nullable types, safe calls ?., elvis operator ?:)", completed: false },
      { id: "kt-data-classes", text: "Use data classes, sealed classes, and pattern matching with when", completed: false },
      { id: "kt-functional", text: "Apply higher-order functions, lambdas, and collection extension functions", completed: false },
      { id: "kt-coroutines", text: "Manage non-blocking asynchronous execution with Kotlin Coroutines and Dispatchers", completed: false },
      { id: "kt-interop", text: "Leverage seamless bidirectional interoperability with existing Java codebases", completed: false }
    ]
  },

  // ==================== MOBILE DEVELOPMENT ====================
  {
    id: "react-native",
    name: "React Native",
    category: "Mobile",
    checklist: [
      { id: "rn-core-components", text: "Build cross-platform screens with View, Text, Image, ScrollView, and FlatList", completed: false },
      { id: "rn-styling", text: "Style mobile screens using StyleSheet and mobile Flexbox defaults", completed: false },
      { id: "rn-navigation", text: "Implement stack, tab, and drawer navigation using React Navigation", completed: false },
      { id: "rn-touch-inputs", text: "Handle mobile touch gestures with Pressable and TextInput controls", completed: false },
      { id: "rn-device-apis", text: "Access native device APIs (AsyncStorage, Camera, Location, Permissions)", completed: false },
      { id: "rn-deployment", text: "Build and bundle production APKs and iOS archive bundles with Expo / CLI", completed: false }
    ]
  },
  {
    id: "flutter",
    name: "Flutter",
    category: "Mobile",
    checklist: [
      { id: "fl-dart-basics", text: "Learn core Dart language concepts (types, classes, null safety, async/await)", completed: false },
      { id: "fl-widgets", text: "Understand Stateless vs Stateful widgets and build declarative UI trees", completed: false },
      { id: "fl-layout", text: "Create responsive mobile layouts with Column, Row, Stack, and Container", completed: false },
      { id: "fl-navigation", text: "Implement named routes and screen transitions with Navigator 2.0", completed: false },
      { id: "fl-state-management", text: "Manage application state using Provider, Riverpod, or BLoC patterns", completed: false },
      { id: "fl-http", text: "Consume REST APIs with http/dio packages and serialize JSON models", completed: false }
    ]
  },
  {
    id: "android-dev",
    name: "Android (Java/Kotlin)",
    category: "Mobile",
    checklist: [
      { id: "and-activities", text: "Understand Activity and Fragment lifecycles and navigation", completed: false },
      { id: "and-ui", text: "Build modern UI using Jetpack Compose or XML ConstraintLayout", completed: false },
      { id: "and-viewmodel", text: "Store and manage UI-related data in a lifecycle-conscious ViewModel", completed: false },
      { id: "and-room-db", text: "Persist local relational data using Android Room database ORM", completed: false },
      { id: "and-retrofit", text: "Perform network calls using Retrofit and OkHttp with Kotlin Coroutines", completed: false },
      { id: "and-playstore", text: "Sign and package Android App Bundles (.aab) for Google Play release", completed: false }
    ]
  },
  {
    id: "ios-dev",
    name: "iOS (Swift)",
    category: "Mobile",
    checklist: [
      { id: "ios-swiftui", text: "Construct declarative user interfaces using SwiftUI Views and Modifiers", completed: false },
      { id: "ios-state", text: "Manage reactive view state with @State, @Binding, and @Observable", completed: false },
      { id: "ios-navigation", text: "Implement multi-screen flows with NavigationStack and NavigationLink", completed: false },
      { id: "ios-networking", text: "Fetch and decode remote REST JSON using URLSession and Codable protocol", completed: false },
      { id: "ios-persistence", text: "Store local data using SwiftData or CoreData framework", completed: false },
      { id: "ios-appstore", text: "Test on physical devices via TestFlight and prepare App Store submissions", completed: false }
    ]
  },

  // ==================== SOFT SKILLS ====================
  {
    id: "communication",
    name: "Communication",
    category: "Soft Skills",
    checklist: [
      { id: "comm-clarity", text: "Articulate complex technical ideas concisely to non-technical stakeholders", completed: false },
      { id: "comm-active-listening", text: "Practice active listening and ask clarifying questions in design discussions", completed: false },
      { id: "comm-writing", text: "Write clear pull request descriptions, bug reports, and design RFCs", completed: false },
      { id: "comm-presentation", text: "Deliver structured presentations and product demonstrations effectively", completed: false },
      { id: "comm-feedback", text: "Give and receive constructive, actionable technical code review feedback", completed: false }
    ]
  },
  {
    id: "problem-solving",
    name: "Problem Solving",
    category: "Soft Skills",
    checklist: [
      { id: "ps-decomposition", text: "Decompose ambiguous business problems into discrete, solvable sub-tasks", completed: false },
      { id: "ps-root-cause", text: "Apply root-cause analysis (5 Whys, fishbone diagram) to resolve production bugs", completed: false },
      { id: "ps-tradeoffs", text: "Identify and articulate technical trade-offs (latency vs cost vs complexity)", completed: false },
      { id: "ps-debugging", text: "Formulate and test testable hypotheses systematically during debugging", completed: false },
      { id: "ps-algorithms", text: "Design efficient algorithmic solutions to novel computational challenges", completed: false }
    ]
  },
  {
    id: "teamwork",
    name: "Teamwork",
    category: "Soft Skills",
    checklist: [
      { id: "tw-collaboration", text: "Collaborate effectively across cross-functional engineering and product teams", completed: false },
      { id: "tw-pair-programming", text: "Engage in productive pair programming and knowledge-sharing sessions", completed: false },
      { id: "tw-conflict-resolution", text: "Navigate technical disagreements professionally and reach consensus", completed: false },
      { id: "tw-empathy", text: "Foster psychological safety and support teammates during on-call and crunch times", completed: false },
      { id: "tw-accountability", text: "Take ownership of deliverables and reliably follow through on commitments", completed: false }
    ]
  },
  {
    id: "leadership",
    name: "Leadership",
    category: "Soft Skills",
    checklist: [
      { id: "ldr-mentorship", text: "Mentor junior developers through onboarding, pairing, and code reviews", completed: false },
      { id: "ldr-vision", text: "Align technical architecture choices with overarching product and business goals", completed: false },
      { id: "ldr-decision-making", text: "Make decisive technical decisions under conditions of uncertainty", completed: false },
      { id: "ldr-delegation", text: "Delegate engineering tasks effectively according to team strengths", completed: false },
      { id: "ldr-advocacy", text: "Advocate for technical debt reduction and developer productivity improvements", completed: false }
    ]
  },
  {
    id: "time-management",
    name: "Time Management",
    category: "Soft Skills",
    checklist: [
      { id: "tm-prioritization", text: "Prioritize high-impact engineering tasks using Eisenhower matrix or MoSCoW", completed: false },
      { id: "tm-estimation", text: "Produce accurate sprint story point and time estimations", completed: false },
      { id: "tm-focus", text: "Block out deep-work focus time and minimize context switching", completed: false },
      { id: "tm-deadlines", text: "Proactively communicate delays and manage delivery expectations before deadlines", completed: false },
      { id: "tm-organization", text: "Maintain an organized workflow using issue trackers (Jira, Linear, Trello)", completed: false }
    ]
  },
  {
    id: "critical-thinking",
    name: "Critical Thinking",
    category: "Soft Skills",
    checklist: [
      { id: "ct-assumptions", text: "Challenge unverified architectural assumptions before writing code", completed: false },
      { id: "ct-data-driven", text: "Validate product hypotheses with real metrics, logs, and telemetry data", completed: false },
      { id: "ct-edge-cases", text: "Anticipate failure modes, security vulnerabilities, and boundary edge cases", completed: false },
      { id: "ct-bias", text: "Recognize cognitive biases in software estimation and design (sunk cost, optimism)", completed: false },
      { id: "ct-continuous-improvement", text: "Conduct blameless post-mortems and iterate continuously on team processes", completed: false }
    ]
  },

  // ==================== FUNDAMENTALS & CS ====================
  {
    id: "dsa",
    name: "Data Structures & Algorithms",
    category: "Fundamentals",
    checklist: [
      { id: "dsa-complexity", text: "Analyze algorithm time and space complexity using Big-O notation", completed: false },
      { id: "dsa-linear", text: "Implement and operate on Arrays, Linked Lists, Stacks, and Queues", completed: false },
      { id: "dsa-hashing", text: "Understand Hash Tables, hash functions, collision resolution, and amortized O(1)", completed: false },
      { id: "dsa-trees", text: "Implement Binary Search Trees, BFS/DFS tree traversals, and balance concepts", completed: false },
      { id: "dsa-heaps", text: "Use Min/Max Heaps and Priority Queues for top-K and scheduling problems", completed: false },
      { id: "dsa-graphs", text: "Represent graphs (Adjacency List/Matrix) and implement Dijkstra, BFS, and DFS", completed: false },
      { id: "dsa-sorting", text: "Understand sorting algorithms (Merge Sort, Quick Sort, Binary Search)", completed: false },
      { id: "dsa-dp", text: "Solve dynamic programming problems using memoization and tabulation", completed: false }
    ]
  },
  {
    id: "system-design",
    name: "System Design",
    category: "Fundamentals",
    checklist: [
      { id: "sd-scalability", text: "Distinguish vertical vs horizontal scaling and identify single points of failure", completed: false },
      { id: "sd-load-balancing", text: "Design load balancing architectures and understand DNS/reverse proxy routing", completed: false },
      { id: "sd-caching", text: "Implement caching strategies (Cache-Aside, Write-Through) with Redis/Memcached", completed: false },
      { id: "sd-databases", text: "Evaluate SQL vs NoSQL, database sharding, replication, and CAP Theorem", completed: false },
      { id: "sd-async-queues", text: "Decouple services using message queues (RabbitMQ, Kafka, AWS SQS)", completed: false },
      { id: "sd-cdn", text: "Utilize Content Delivery Networks (CDNs) for global static asset distribution", completed: false },
      { id: "sd-rate-limiting", text: "Design distributed rate limiters using Token Bucket or Leaky Bucket algorithms", completed: false },
      { id: "sd-microservices", text: "Design microservice boundaries, API Gateways, and event-driven communication", completed: false }
    ]
  },
  {
    id: "operating-systems",
    name: "Operating Systems",
    category: "Fundamentals",
    checklist: [
      { id: "os-processes-threads", text: "Understand processes, threads, context switching, and PCB structures", completed: false },
      { id: "os-scheduling", text: "Compare CPU scheduling algorithms (Round Robin, Priority, Multi-level queue)", completed: false },
      { id: "os-synchronization", text: "Understand race conditions, critical sections, Mutexes, and Semaphores", completed: false },
      { id: "os-deadlocks", text: "Understand the 4 Coffman deadlock conditions, prevention, and detection", completed: false },
      { id: "os-memory-mgmt", text: "Understand virtual memory, paging, page replacement algorithms, and TLBs", completed: false },
      { id: "os-file-systems", text: "Understand inodes, file permissions, directory structures, and disk scheduling", completed: false }
    ]
  },
  {
    id: "computer-networks",
    name: "Computer Networks",
    category: "Fundamentals",
    checklist: [
      { id: "net-osi-tcpip", text: "Understand the 7-layer OSI model and the 4-layer TCP/IP protocol stack", completed: false },
      { id: "net-ip-addressing", text: "Understand IPv4 / IPv6 addressing, subnetting, CIDR notation, and NAT", completed: false },
      { id: "net-tcp-udp", text: "Compare TCP (3-way handshake, reliability, flow control) vs UDP (low latency)", completed: false },
      { id: "net-dns", text: "Trace DNS resolution workflow (Root, TLD, Authoritative nameservers, records)", completed: false },
      { id: "net-http-https", text: "Understand HTTP/1.1 vs HTTP/2 vs HTTP/3 and TLS cryptographic handshakes", completed: false },
      { id: "net-websockets", text: "Implement full-duplex persistent bidirectional communication via WebSockets", completed: false },
      { id: "net-firewalls", text: "Understand firewalls, port forwarding, proxies, and VPN tunnels", completed: false }
    ]
  },
  {
    id: "dbms",
    name: "DBMS",
    category: "Fundamentals",
    checklist: [
      { id: "dbms-relational-model", text: "Understand relational models, schemas, tuples, and primary/foreign keys", completed: false },
      { id: "dbms-normalization", text: "Apply database normalization forms (1NF, 2NF, 3NF, BCNF) to eliminate redundancy", completed: false },
      { id: "dbms-acid", text: "Understand ACID properties (Atomicity, Consistency, Isolation, Durability)", completed: false },
      { id: "dbms-indexing-structures", text: "Understand B-Trees, B+ Trees, and Hash indexing internals", completed: false },
      { id: "dbms-concurrency", text: "Understand Two-Phase Locking (2PL), deadlock handling, and isolation levels", completed: false },
      { id: "dbms-query-optimization", text: "Analyze query execution plans and optimize slow SQL queries with indexes", completed: false }
    ]
  },
  {
    id: "oop-concepts",
    name: "OOP Concepts",
    category: "Fundamentals",
    checklist: [
      { id: "oop-encapsulation", text: "Implement encapsulation using private fields and public accessors", completed: false },
      { id: "oop-abstraction", text: "Design clean interfaces and abstract classes to hide implementation details", completed: false },
      { id: "oop-inheritance", text: "Model domain relationships with class inheritance and method overriding", completed: false },
      { id: "oop-polymorphism", text: "Apply compile-time (overloading) and runtime (dynamic dispatch) polymorphism", completed: false },
      { id: "oop-solid", text: "Understand and apply all 5 SOLID object-oriented design principles", completed: false },
      { id: "oop-composition", text: "Follow the 'Composition over Inheritance' architectural design rule", completed: false }
    ]
  },
  {
    id: "design-patterns",
    name: "Design Patterns",
    category: "Fundamentals",
    checklist: [
      { id: "dp-creational", text: "Implement creational patterns (Singleton, Factory Method, Builder)", completed: false },
      { id: "dp-structural", text: "Implement structural patterns (Adapter, Decorator, Facade, Composite)", completed: false },
      { id: "dp-behavioral", text: "Implement behavioral patterns (Observer, Strategy, Command, Iterator)", completed: false },
      { id: "dp-dependency-injection", text: "Apply Inversion of Control (IoC) and Dependency Injection patterns", completed: false },
      { id: "dp-antipatterns", text: "Identify and refactor common anti-patterns (God Object, Spaghetti Code)", completed: false }
    ]
  },
  {
    id: "agile-scrum",
    name: "Agile / Scrum",
    category: "Fundamentals",
    checklist: [
      { id: "ag-manifesto", text: "Understand Agile manifesto principles and adaptive planning mindsets", completed: false },
      { id: "ag-scrum-roles", text: "Understand Scrum roles (Product Owner, Scrum Master, Development Team)", completed: false },
      { id: "ag-ceremonies", text: "Participate in Sprint Planning, Daily Standups, Sprint Reviews, and Retrospectives", completed: false },
      { id: "ag-artifacts", text: "Manage Product Backlog, Sprint Backlog, User Stories, and Burndown Charts", completed: false },
      { id: "ag-definition-of-done", text: "Define clear Acceptance Criteria and rigorous Definition of Done (DoD)", completed: false }
    ]
  },
  {
    id: "testing",
    name: "Testing (Unit/Integration)",
    category: "Fundamentals",
    checklist: [
      { id: "test-pyramid", text: "Understand the test pyramid (Unit tests, Integration tests, End-to-End tests)", completed: false },
      { id: "test-unit-frameworks", text: "Write unit tests with assertions using Jest, Mocha, or JUnit", completed: false },
      { id: "test-mocks-spies", text: "Mock external dependencies, network calls, and database connections", completed: false },
      { id: "test-integration-apis", text: "Write integration tests for HTTP endpoints using Supertest or Testcontainers", completed: false },
      { id: "test-coverage", text: "Measure code coverage (statement, branch) and maintain meaningful assertions", completed: false },
      { id: "test-tdd", text: "Understand Test-Driven Development (TDD) Red-Green-Refactor cycle", completed: false }
    ]
  },
  {
    id: "cybersecurity-basics",
    name: "Cybersecurity Basics",
    category: "Fundamentals",
    checklist: [
      { id: "sec-cia-triad", text: "Understand the CIA triad (Confidentiality, Integrity, Availability)", completed: false },
      { id: "sec-owasp-top10", text: "Understand OWASP Top 10 web vulnerabilities (SQL Injection, XSS, CSRF, IDOR)", completed: false },
      { id: "sec-auth-passwords", text: "Implement secure password hashing using bcrypt/Argon2 with salts", completed: false },
      { id: "sec-jwt-sessions", text: "Secure JWT tokens, HTTP-only cookies, and session management", completed: false },
      { id: "sec-encryption", text: "Understand symmetric vs asymmetric encryption, hashing, and HTTPS/TLS", completed: false },
      { id: "sec-headers", text: "Configure Content Security Policy (CSP), CORS, and anti-clickjacking headers", completed: false }
    ]
  }
];

module.exports = { skillCatalog, MASTER_SKILL_CATALOG: skillCatalog };
