
import "dotenv/config";
console.log("Cloudinary Check:", {
  cloudName: !!process.env.CLOUDINARY_CLOUD_NAME,
  apiKey: !!process.env.CLOUDINARY_API_KEY,
  apiSecret: !!process.env.CLOUDINARY_API_SECRET,
});
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import cloudinary from "../config/cloudinary.js";
import mongoose from "mongoose";

import { db } from "../config/db.js";
import { User } from "../models/User.js";
import { Post } from "../models/Post.js";

const articles = [
  // =====================================
  // AUTHOR 1 - AI AND EMERGING TECHNOLOGY
  // =====================================
  {
    title: "Artificial Intelligence in 2026: A Complete Beginner's Guide",
    description: "Discover how artificial intelligence works, where it is used, and how it is transforming modern businesses and everyday life.",
    tags: ["AI", "Artificial Intelligence", "Technology"],
    intro: "Artificial Intelligence has moved beyond science fiction and become an important part of everyday technology. From smart assistants and recommendation systems to advanced coding tools, AI is changing how people work, learn, and solve problems. Understanding its fundamentals can help anyone make better use of this technology.",
    sections: [
      {
        heading: "What Is Artificial Intelligence?",
        body: "Artificial Intelligence is a field of computer science focused on creating systems that can perform tasks commonly associated with human intelligence. These tasks include recognizing patterns, understanding language, analyzing information, making predictions, and solving problems."
      },
      {
        heading: "How Does AI Work?",
        body: "AI systems process information using algorithms and computational models. Many modern systems learn patterns from large datasets. They use those patterns to generate predictions, recommendations, or responses when they receive new information."
      },
      {
        heading: "Real-World Applications",
        body: "AI is used in healthcare research, online shopping recommendations, fraud detection, customer support, education, transportation, and software development. These applications help organizations process information faster and improve certain workflows."
      },
      {
        heading: "Benefits and Limitations",
        body: "AI can improve productivity, reduce repetitive work, and help people explore complex information. However, it can also make mistakes, reflect biases in its training data, and produce misleading answers. Human review remains essential."
      }
    ],
    conclusion: "Artificial Intelligence is a powerful technology, but understanding its strengths and limitations is just as important as learning how to use it. Start with the fundamentals, experiment with practical tools, and keep learning as the technology evolves."
  },
  {
    title: "How ChatGPT Is Changing Education, Business and Software Development",
    description: "Explore practical ways ChatGPT helps students, professionals, businesses, and developers work more efficiently.",
    tags: ["ChatGPT", "AI Tools", "Productivity"],
    intro: "AI assistants have changed the way people search for information, organize ideas, and approach everyday challenges. ChatGPT is one example of a conversational AI tool that can help users understand topics, draft content, and explore solutions.",
    sections: [
      {
        heading: "AI as a Learning Assistant",
        body: "Students can use conversational AI to simplify difficult concepts, generate practice questions, and explore unfamiliar subjects. The most effective approach is to use it as a learning companion rather than a replacement for independent thinking."
      },
      {
        heading: "Improving Business Workflows",
        body: "Businesses can use AI assistants to draft communications, summarize documents, brainstorm marketing ideas, and organize information. These tasks can become faster when the user provides clear instructions and reviews the results."
      },
      {
        heading: "Helping Software Developers",
        body: "Developers can ask AI assistants to explain code, suggest debugging strategies, write test examples, and compare implementation approaches. Generated code should always be reviewed, tested, and understood before it enters a real application."
      },
      {
        heading: "Limitations You Should Understand",
        body: "AI assistants may misunderstand a question or confidently produce incorrect information. They do not automatically know the latest state of every project or system. Sensitive information should not be shared without considering privacy and security."
      }
    ],
    conclusion: "ChatGPT is most useful when people combine its speed with their own knowledge and judgment. Treat its output as a starting point, verify important details, and use it to improve your workflow."
  },
  {
    title: "10 AI Tools That Can Improve a Developer's Daily Workflow",
    description: "Explore useful AI coding assistants and productivity tools for writing code, debugging, documentation, and development.",
    tags: ["AI Tools", "Coding", "Developers"],
    intro: "Software developers spend time writing code, understanding errors, reading documentation, testing applications, and communicating with teammates. AI-powered tools can assist with many of these activities when used carefully.",
    sections: [
      {
        heading: "AI Coding Assistants",
        body: "Tools such as GitHub Copilot, Cursor, and similar coding assistants can suggest code, explain existing functions, and help developers explore implementation ideas. They are most effective when developers provide clear context."
      },
      {
        heading: "Research and Learning Assistants",
        body: "Conversational AI tools can explain programming concepts, compare technologies, and help developers understand unfamiliar libraries. Always verify important answers against official documentation."
      },
      {
        heading: "Testing and Debugging",
        body: "AI can help generate test cases, identify possible edge cases, and explain error messages. Developers should still run tests and reproduce bugs instead of trusting suggestions blindly."
      },
      {
        heading: "A Practical Workflow",
        body: "Start by selecting one repetitive task. Ask the AI tool for assistance, review the output, test the result, and measure whether it actually saves time. Avoid adding tools simply because they are popular."
      }
    ],
    conclusion: "AI tools can make development more efficient, but strong programming fundamentals remain essential. The best developers use AI to support their skills, not replace their understanding."
  },
  {
    title: "Machine Learning Explained: From Data to Intelligent Predictions",
    description: "Understand machine learning fundamentals, training data, common algorithms, and real-world applications with simple examples.",
    tags: ["Machine Learning", "AI", "Data Science"],
    intro: "Machine Learning is one of the major technologies behind modern artificial intelligence. Instead of manually writing every rule, developers can train systems to recognize patterns in data and make predictions.",
    sections: [
      {
        heading: "What Is Machine Learning?",
        body: "Machine Learning is an approach in which a computer system learns patterns from examples. A model is trained using data and then evaluated on information it has not previously seen."
      },
      {
        heading: "Supervised Learning",
        body: "Supervised learning uses labeled examples. For instance, a model can learn from historical house prices and property features to estimate the price of another house."
      },
      {
        heading: "Unsupervised and Reinforcement Learning",
        body: "Unsupervised learning looks for patterns in data without predefined labels. Reinforcement learning trains an agent through actions, feedback, and rewards in an environment."
      },
      {
        heading: "Why Data Quality Matters",
        body: "A model can only learn from the information available to it. Incomplete, biased, or inaccurate datasets can produce unreliable results. Good data preparation and evaluation are essential parts of machine learning."
      }
    ],
    conclusion: "Machine Learning becomes easier to understand when you connect its concepts to real problems. Begin with simple datasets, experiment with models, and learn how to evaluate their predictions."
  },
  {
    title: "Generative AI Explained: How Machines Create Text, Images and More",
    description: "Learn how generative AI creates new content, how popular models work, and what responsible usage looks like.",
    tags: ["Generative AI", "AI", "Innovation"],
    intro: "Generative AI refers to systems that can produce new content such as text, images, audio, and code. These systems learn patterns from training data and use those patterns to create outputs based on user instructions.",
    sections: [
      {
        heading: "What Makes Generative AI Different?",
        body: "Traditional software often follows explicitly defined instructions. Generative systems instead use trained models to produce new outputs based on patterns learned during training."
      },
      {
        heading: "Text and Image Generation",
        body: "Language models generate text based on context, while image generation systems can create visuals from prompts. Different architectures and training methods are used for different types of content."
      },
      {
        heading: "Where Is It Used?",
        body: "Generative AI supports content drafting, design exploration, software development, education, research, and creative experimentation. The quality of the output depends on the model, instructions, and available context."
      },
      {
        heading: "Responsible AI Usage",
        body: "Users should review generated content for accuracy, respect copyright and privacy, and avoid presenting synthetic material as verified evidence. Human judgment is important when publishing or sharing AI-generated work."
      }
    ],
    conclusion: "Generative AI is expanding the possibilities of digital creation. Learning how it works and understanding its limitations helps people use it more effectively and responsibly."
  },
  {
    title: "Cybersecurity in the Age of Artificial Intelligence",
    description: "Discover how AI supports threat detection, fraud monitoring, security analysis, and modern cybersecurity practices.",
    tags: ["Cybersecurity", "AI", "Information Security"],
    intro: "Digital systems generate enormous amounts of information, making security monitoring increasingly challenging. Artificial Intelligence can help security teams identify unusual patterns and prioritize suspicious activity.",
    sections: [
      {
        heading: "AI for Threat Detection",
        body: "Machine learning systems can analyze network activity, login behavior, and system events to identify patterns that may indicate suspicious activity. These alerts help security professionals investigate potential threats."
      },
      {
        heading: "Fraud and Anomaly Detection",
        body: "Financial services can use automated systems to identify transactions that differ from normal behavior. Unusual activity can be flagged for further investigation rather than automatically treated as proof of fraud."
      },
      {
        heading: "The Risks of AI",
        body: "AI systems can generate false alerts, overlook unfamiliar attacks, or be manipulated by poor-quality inputs. Security teams must continuously evaluate their tools and maintain human oversight."
      },
      {
        heading: "Security Fundamentals Still Matter",
        body: "Strong passwords, multi-factor authentication, regular updates, backups, access controls, and security awareness remain essential. AI should complement these foundational practices."
      }
    ],
    conclusion: "AI gives cybersecurity professionals additional ways to analyze information, but it is not a complete security solution. Effective protection requires technology, skilled people, and consistent security practices."
  },
  {
    title: "AI Automation: Building Smarter Business Workflows",
    description: "Learn how AI automation connects applications, reduces repetitive work, and improves everyday business processes.",
    tags: ["Automation", "AI", "Business Technology"],
    intro: "Many businesses spend valuable time moving information between applications, responding to common requests, and performing repetitive tasks. Workflow automation can reduce this manual effort, while AI can add capabilities such as text analysis and classification.",
    sections: [
      {
        heading: "What Is Workflow Automation?",
        body: "Workflow automation connects a series of actions so that a process can run with less manual involvement. For example, a new customer form submission could trigger an email and create a record in a database."
      },
      {
        heading: "Where AI Adds Value",
        body: "AI can classify incoming messages, summarize documents, extract information, and help generate responses. These capabilities can make workflows more flexible than simple fixed rules."
      },
      {
        heading: "Tools and Integrations",
        body: "Platforms such as n8n and other automation services can connect APIs, databases, email services, and business applications. Developers can also build custom workflows using Node.js and REST APIs."
      },
      {
        heading: "Designing Reliable Automations",
        body: "Start with a clearly defined process, validate incoming data, handle errors, and log important actions. Sensitive operations should include appropriate permissions and human approval."
      }
    ],
    conclusion: "Good automation solves a real problem instead of adding unnecessary complexity. Begin with a small workflow, measure its impact, and improve it based on actual results."
  },
  {
    title: "Will Artificial Intelligence Replace Software Developers?",
    description: "Understand AI's impact on programming careers, the skills developers still need, and how to adapt to changing technology.",
    tags: ["Software Engineering", "AI", "Career"],
    intro: "AI coding tools can now generate functions, explain errors, and suggest entire code structures. This has created an important question for the software industry: how will the role of developers change?",
    sections: [
      {
        heading: "What AI Can Already Do",
        body: "AI tools can assist with repetitive code generation, documentation drafts, test examples, and explanations of unfamiliar code. They can help developers move through certain tasks more quickly."
      },
      {
        heading: "What Still Requires Human Judgment?",
        body: "Understanding business requirements, designing reliable systems, making architectural decisions, managing security, and communicating with stakeholders require context and responsibility beyond code generation."
      },
      {
        heading: "Skills Worth Developing",
        body: "Programming fundamentals, data structures, databases, API design, debugging, system design, testing, and problem-solving remain valuable. Learning how to evaluate AI-generated code is also increasingly useful."
      },
      {
        heading: "How Developers Can Adapt",
        body: "Use AI to support learning and productivity, but continue building real projects. Practice debugging independently, read documentation, and understand the decisions behind your code."
      }
    ],
    conclusion: "The future of software development will continue to evolve. Developers who combine strong engineering fundamentals with responsible use of AI will be better prepared for that change."
  },
  {
    title: "Large Language Models: How LLMs Understand and Generate Text",
    description: "Explore tokens, context windows, model training, and the technology behind modern large language models.",
    tags: ["LLM", "Deep Learning", "Artificial Intelligence"],
    intro: "Large Language Models have become a major part of modern AI applications. They power conversational assistants, text summarization, coding support, and many other language-based experiences.",
    sections: [
      {
        heading: "What Is an LLM?",
        body: "A Large Language Model is a machine learning model trained on large collections of text. It learns statistical relationships between language patterns and uses them to generate contextually relevant output."
      },
      {
        heading: "Understanding Tokens",
        body: "Models process text as tokens, which may represent whole words, parts of words, or other text units. Tokenization allows models to convert language into a format that can be processed computationally."
      },
      {
        heading: "Context Windows",
        body: "A context window defines how much information a model can consider during a particular interaction. Larger context windows can support longer documents, but they do not guarantee perfect understanding."
      },
      {
        heading: "Limitations and Hallucinations",
        body: "LLMs can generate convincing but inaccurate statements. They may also misunderstand ambiguous instructions or lack access to current information. Important results should be independently checked."
      }
    ],
    conclusion: "Understanding the basics of LLMs helps developers build better AI-powered applications. Learn about prompts, tokens, model limitations, and evaluation before integrating them into real products."
  },
  {
    title: "The Future of Technology: AI Agents, Robotics and Smart Systems",
    description: "Explore emerging technology trends including AI agents, robotics, multimodal systems, and intelligent automation.",
    tags: ["Future Technology", "AI Agents", "Innovation"],
    intro: "Technology is evolving through advances in artificial intelligence, connected devices, robotics, and cloud computing. These developments are creating new ways for software and physical systems to interact with the world.",
    sections: [
      {
        heading: "AI Agents",
        body: "AI agents are systems designed to pursue tasks using models, tools, and defined workflows. Depending on their permissions, they may search information, interact with software, or perform multi-step operations."
      },
      {
        heading: "Multimodal AI",
        body: "Multimodal systems can work with different types of information, such as text, images, audio, and video. This allows applications to support richer interactions and more complex tasks."
      },
      {
        heading: "Robotics and Connected Devices",
        body: "Robotics combines software, sensors, and physical components to perform tasks in real environments. Connected devices can also collect information and communicate with other systems."
      },
      {
        heading: "Challenges Ahead",
        body: "Privacy, security, reliability, cost, accessibility, and responsible decision-making will influence how quickly these technologies are adopted. Real-world systems need careful testing."
      }
    ],
    conclusion: "The future of technology will be shaped by how people build and use emerging systems. Staying curious, learning continuously, and focusing on real problems are excellent ways to prepare."
  },

  // =====================================
  // AUTHOR 2 - WEB DEVELOPMENT AND MERN
  // =====================================
  {
    title: "MERN Stack Development: Build Modern Full-Stack Applications",
    description: "Learn how MongoDB, Express, React, and Node.js work together to build scalable full-stack web applications.",
    tags: ["MERN Stack", "React", "Node.js"],
    intro: "Modern web applications often need interactive interfaces, reliable APIs, and databases that can manage changing information. The MERN stack combines four popular JavaScript technologies to build complete applications.",
    sections: [
      {
        heading: "Understanding the Four Technologies",
        body: "MongoDB stores application data, Express.js provides backend routing and middleware, React builds interactive user interfaces, and Node.js runs JavaScript on the server."
      },
      {
        heading: "How the Frontend and Backend Communicate",
        body: "A React application sends HTTP requests to backend API endpoints. Express processes those requests, interacts with MongoDB when needed, and returns responses that the frontend can display."
      },
      {
        heading: "A Typical MERN Project Structure",
        body: "Many projects separate client and server code. The client contains pages, components, and API services. The server contains routes, controllers, models, middleware, and configuration."
      },
      {
        heading: "Building a Real Project",
        body: "Start with authentication and a simple CRUD feature. Then add validation, access control, error handling, pagination, and deployment. Testing each stage makes debugging easier."
      }
    ],
    conclusion: "The MERN stack is a practical way to build full-stack JavaScript applications. Focus on understanding how each layer communicates rather than simply copying code."
  },
  {
    title: "React Hooks Explained: useState, useEffect and Custom Hooks",
    description: "Understand essential React Hooks with practical examples and learn how to organize reusable component logic.",
    tags: ["React", "JavaScript", "Frontend"],
    intro: "React Hooks allow functional components to manage state and interact with component lifecycle behavior. They also make it possible to extract reusable logic into custom Hooks.",
    sections: [
      {
        heading: "useState for Component State",
        body: "The useState Hook allows a component to store information such as form values, selected tabs, counters, and loading states. Updating state tells React that the component may need to render again."
      },
      {
        heading: "useEffect for Side Effects",
        body: "useEffect is commonly used to synchronize a component with external systems, such as fetching data or registering event listeners. Dependencies determine when the effect runs again, and cleanup functions help prevent unwanted behavior."
      },
      {
        heading: "Custom Hooks",
        body: "A custom Hook extracts reusable stateful logic into a function whose name starts with use. For example, a useFetch Hook might manage loading, data, and error states for a reusable data-fetching workflow."
      },
      {
        heading: "Common Mistakes",
        body: "Avoid calling Hooks conditionally or inside loops. Keep effect dependencies accurate and do not use effects for calculations that can be derived directly during rendering."
      }
    ],
    conclusion: "Learning Hooks makes React applications easier to organize and maintain. Practice with small components before introducing complex state management patterns."
  },
  {
    title: "REST API Design: Best Practices for Node.js and Express",
    description: "Learn how to design consistent REST APIs using HTTP methods, status codes, validation, and structured responses.",
    tags: ["REST API", "Express.js", "Backend"],
    intro: "APIs allow different software systems to exchange information. A well-designed REST API gives frontend applications and external clients a predictable way to interact with backend resources.",
    sections: [
      {
        heading: "Use Resource-Based Endpoints",
        body: "Organize endpoints around resources such as users, posts, comments, and products. For example, GET /api/posts can retrieve posts while POST /api/posts can create a new resource."
      },
      {
        heading: "Choose Appropriate HTTP Methods",
        body: "GET retrieves data, POST creates resources, PUT replaces a resource, PATCH updates selected fields, and DELETE removes a resource. Choose methods according to the action being performed."
      },
      {
        heading: "Use Meaningful Status Codes",
        body: "Return status codes that describe the result. Common examples include 200 for successful requests, 201 for created resources, 400 for invalid input, 401 for unauthenticated requests, and 404 for missing resources."
      },
      {
        heading: "Validation and Error Handling",
        body: "Validate request parameters and body data before processing. Return consistent error responses and avoid exposing internal stack traces or secrets to clients."
      }
    ],
    conclusion: "Good API design improves frontend integration, debugging, and long-term maintenance. Consistency and clear documentation are just as important as implementing the endpoints."
  },
  {
    title: "MongoDB and Mongoose: A Practical Guide for Beginners",
    description: "Understand MongoDB collections, documents, Mongoose schemas, models, validation, and database relationships.",
    tags: ["MongoDB", "Mongoose", "Database"],
    intro: "Databases are a core part of almost every full-stack application. MongoDB offers a document-oriented data model, while Mongoose provides a structured way to work with MongoDB from Node.js.",
    sections: [
      {
        heading: "Collections and Documents",
        body: "MongoDB stores records as documents inside collections. Documents use a flexible structure that can represent users, articles, orders, comments, and other application data."
      },
      {
        heading: "What Mongoose Provides",
        body: "Mongoose allows developers to define schemas and models. Schemas describe expected fields, data types, validation rules, defaults, and relationships."
      },
      {
        heading: "Validation and Relationships",
        body: "Required fields, minimum lengths, enums, and unique indexes help enforce data rules. ObjectId references can connect documents, while populate can retrieve related records."
      },
      {
        heading: "Database Best Practices",
        body: "Create useful indexes, validate user input, avoid unnecessary queries, and keep database credentials in environment variables. Plan data structures around the queries your application needs."
      }
    ],
    conclusion: "MongoDB and Mongoose provide a practical foundation for Node.js applications. Understanding schemas, indexes, and query behavior helps you build more reliable data layers."
  },
  {
    title: "JWT Authentication in Node.js: Access Tokens and Refresh Tokens",
    description: "Learn how JWT authentication works and how access tokens, refresh tokens, and protected routes improve application security.",
    tags: ["JWT", "Node.js", "Authentication"],
    intro: "Authentication helps applications identify users and control access to protected features. JSON Web Tokens are commonly used in Node.js applications to represent authenticated sessions.",
    sections: [
      {
        heading: "What Is a JWT?",
        body: "A JSON Web Token is a compact token format containing claims that can be digitally signed. A server can verify the signature and read trusted claims, provided the token is valid and has not expired."
      },
      {
        heading: "Access Tokens",
        body: "Access tokens are used to authorize requests to protected API endpoints. Keeping their lifetime relatively short can reduce the impact of accidental exposure."
      },
      {
        heading: "Refresh Tokens",
        body: "Refresh tokens can be used to obtain new access tokens without asking users to log in again. They need careful storage, expiration, rotation, and revocation handling."
      },
      {
        heading: "Security Best Practices",
        body: "Use strong secrets stored in environment variables, validate token claims, protect refresh-token cookies, and avoid placing sensitive information inside token payloads. Always use HTTPS in production."
      }
    ],
    conclusion: "JWT authentication is useful, but security depends on the complete session design. Understand token expiration, storage, rotation, and logout behavior before deploying authentication."
  },
  {
    title: "JavaScript ES6+ Features Every Modern Developer Should Know",
    description: "Master modern JavaScript features including arrow functions, destructuring, promises, modules, and async/await.",
    tags: ["JavaScript", "ES6", "Programming"],
    intro: "JavaScript has evolved significantly, introducing features that make applications easier to write and maintain. Understanding modern syntax is valuable for both frontend and backend developers.",
    sections: [
      {
        heading: "Let, Const and Arrow Functions",
        body: "let and const provide block-scoped variable declarations. Arrow functions offer concise function syntax and lexical handling of this, making them useful for callbacks and functional patterns."
      },
      {
        heading: "Destructuring and Spread Syntax",
        body: "Destructuring extracts values from arrays and objects. Spread syntax can copy or combine iterable values and object properties, although nested objects may still share references."
      },
      {
        heading: "Promises and Async/Await",
        body: "Promises represent the eventual result of asynchronous operations. Async/await makes promise-based code easier to read, while try/catch helps handle errors."
      },
      {
        heading: "Modules and Modern Development",
        body: "ES modules use import and export to organize code into reusable files. This makes it easier to separate application logic and maintain larger projects."
      }
    ],
    conclusion: "Modern JavaScript features help developers write cleaner applications. Learn the underlying concepts, practice them in small projects, and understand how asynchronous code behaves."
  },
  {
    title: "Frontend vs Backend Development: What Should Beginners Learn?",
    description: "Compare frontend and backend development, understand their responsibilities, and choose a practical learning path.",
    tags: ["Frontend", "Backend", "Web Development"],
    intro: "Web development includes multiple layers that work together to deliver an application. Frontend development focuses on the user experience, while backend development handles server-side logic and data.",
    sections: [
      {
        heading: "What Is Frontend Development?",
        body: "Frontend developers build the parts of an application that users interact with. HTML structures content, CSS controls presentation, and JavaScript adds interactive behavior. Frameworks such as React help organize complex interfaces."
      },
      {
        heading: "What Is Backend Development?",
        body: "Backend developers build APIs, manage authentication, process business rules, and communicate with databases. Technologies such as Node.js, Express, and MongoDB are common in JavaScript-based backend development."
      },
      {
        heading: "Which Skills Are Shared?",
        body: "Both areas benefit from problem-solving, debugging, Git, HTTP fundamentals, security awareness, and an understanding of how applications communicate."
      },
      {
        heading: "A Practical Learning Roadmap",
        body: "Start with HTML, CSS, and JavaScript. Build interactive frontend projects, then learn a backend framework and database. Finally, connect both sides through APIs and deploy a complete application."
      }
    ],
    conclusion: "There is no single best path for everyone. Explore both areas through small projects and gradually focus on the work you enjoy most."
  },
  {
    title: "Web Application Security: Essential Practices for Developers",
    description: "Learn practical web security fundamentals covering authentication, validation, access control, and secure configuration.",
    tags: ["Web Security", "Backend", "Cybersecurity"],
    intro: "A web application can handle personal information, user accounts, and important business data. Security must therefore be considered throughout development rather than added only before deployment.",
    sections: [
      {
        heading: "Validate and Sanitize Input",
        body: "Never assume that information received from a browser is trustworthy. Validate data types, lengths, formats, and allowed values on the server. Escape or sanitize content appropriately before displaying user-generated HTML."
      },
      {
        heading: "Protect Authentication",
        body: "Store passwords using a dedicated password-hashing algorithm such as bcrypt or Argon2. Use secure session practices, token expiration, and appropriate cookie settings."
      },
      {
        heading: "Enforce Authorization",
        body: "Authentication identifies a user, while authorization determines what that user can do. Check permissions on the backend for every protected operation instead of relying only on frontend route protection."
      },
      {
        heading: "Secure Application Configuration",
        body: "Keep secrets out of source control, configure CORS carefully, use HTTPS, update dependencies, and avoid exposing detailed server errors in production."
      }
    ],
    conclusion: "Security is an ongoing responsibility. Build defensive habits from the beginning, review permissions carefully, and test your application from the perspective of an untrusted user."
  },
  {
    title: "How to Deploy a MERN Stack Application for Real Users",
    description: "Learn the key steps for deploying a React and Node.js application with environment variables, databases, and production checks.",
    tags: ["Deployment", "MERN Stack", "DevOps"],
    intro: "Building an application locally is only one part of software development. Deployment makes the application accessible to users and introduces important concerns such as configuration, reliability, and security.",
    sections: [
      {
        heading: "Prepare the Application",
        body: "Before deployment, confirm that the frontend builds successfully and the backend starts without errors. Remove development-only assumptions and check that API endpoints use configurable environment variables."
      },
      {
        heading: "Configure the Database",
        body: "Use a production database connection string stored securely in the hosting provider's environment settings. Configure database network access and create a database user with appropriate permissions."
      },
      {
        heading: "Deploy Frontend and Backend",
        body: "The React frontend can be deployed to a static hosting platform, while the Express backend runs on a server hosting service. Configure the frontend API URL and backend CORS origin to match the deployed domains."
      },
      {
        heading: "Test the Production Application",
        body: "Test registration, login, protected routes, data creation, file uploads, and logout. Inspect browser network requests and backend logs to identify configuration or CORS problems."
      }
    ],
    conclusion: "A successful deployment requires more than uploading files. Verify environment variables, database access, security settings, and complete user flows before sharing the application."
  },
  {
    title: "Building a Blog Platform with React, Node.js and MongoDB",
    description: "Follow the architecture of a full-stack blogging platform with user roles, article publishing, comments, and bookmarks.",
    tags: ["Blog Development", "React", "MongoDB"],
    intro: "A blogging platform is an excellent full-stack project because it combines authentication, content management, database relationships, and an interactive reading experience.",
    sections: [
      {
        heading: "Plan the Main Features",
        body: "A useful blogging platform may include registration, login, author profiles, article publishing, comments, likes, bookmarks, search, and administrative moderation."
      },
      {
        heading: "Design the Database",
        body: "Common models include User, Post, Comment, Like, and Bookmark. References connect related records, while indexes help support common queries such as searching published posts."
      },
      {
        heading: "Build the API",
        body: "Create endpoints for authentication, article management, comments, and user interactions. Apply validation and role-based authorization on the server."
      },
      {
        heading: "Create a Great Reading Experience",
        body: "Use readable typography, appropriate line spacing, clear headings, responsive layouts, and useful article recommendations. Keep navigation simple so readers can focus on content."
      }
    ],
    conclusion: "A blogging platform demonstrates many important full-stack skills. Build it in stages, test each feature, and prioritize both secure functionality and a comfortable reader experience."
  },
  {
    title: "Git and GitHub for Beginners: A Practical Developer Workflow",
    description: "Learn essential Git commands, commits, branches, GitHub repositories, and collaboration practices for software projects.",
    tags: ["Git", "GitHub", "Developer Tools"],
    intro: "Version control helps developers track code changes and collaborate safely. Git is one of the most widely used version control systems, while GitHub provides hosting and collaboration tools for Git repositories.",
    sections: [
      {
        heading: "What Is Git?",
        body: "Git records changes to files over time. Developers can review earlier versions, create branches, compare changes, and restore work when needed."
      },
      {
        heading: "Essential Commands",
        body: "git init creates a repository, git status shows working-tree changes, git add stages files, git commit saves a snapshot, and git push sends commits to a remote repository."
      },
      {
        heading: "Working with Branches",
        body: "Branches allow developers to work on features or fixes separately. After reviewing and testing changes, they can merge the work into the main development branch."
      },
      {
        heading: "Protecting Your Repository",
        body: "Never commit passwords, API keys, private environment files, or sensitive user data. Use .gitignore to exclude files that should remain local."
      }
    ],
    conclusion: "Git becomes easier with regular practice. Learn the basic commands first, make meaningful commits, and use branches to keep project changes organized."
  }
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Images will be downloaded to this folder on your PC
const imageFolder = path.resolve(__dirname, "../../uploads/seed-images");

// 20 topic-related cover images
const coverImages = [
  "https://images.unsplash.com/photo-1677442136019-21780ecad995",
  "https://images.unsplash.com/photo-1485827404703-89b55fcc595e",
  "https://images.unsplash.com/photo-1518770660439-4636190af475",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa",
  "https://images.unsplash.com/photo-1535223289827-42f1e9919769",
  "https://images.unsplash.com/photo-1526378722484-bd91ca387e72",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
  "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb",
  "https://images.unsplash.com/photo-1515879218367-8466d910aaa4",
  "https://images.unsplash.com/photo-1531297484001-80022131f5a1",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c",
  "https://images.unsplash.com/photo-1558494949-ef010cbdcc31",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c",
  "https://images.unsplash.com/photo-1518770660439-4636190af475",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa"
];

const downloadAndUploadImage = async (imageUrl, slug) => {
  await fs.mkdir(imageFolder, { recursive: true });

  const localPath = path.join(imageFolder, `${slug}.jpg`);

  // Download image to PC if it does not exist
  try {
    await fs.access(localPath);
    console.log(`Image already downloaded: ${slug}`);
  } catch {
    const response = await fetch(
      `${imageUrl}?auto=format&fit=crop&w=1200&q=80`
    );

    if (!response.ok) {
      throw new Error(`Image download failed: ${imageUrl}`);
    }

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.startsWith("image/")) {
      throw new Error(`Invalid image response: ${imageUrl}`);
    }

    const imageBuffer = Buffer.from(await response.arrayBuffer());

    await fs.writeFile(localPath, imageBuffer);

    console.log(`Downloaded: ${slug}`);
  }

  // Upload local image to Cloudinary
  const uploadResult = await cloudinary.uploader.upload(localPath, {
    folder: "devpress/covers",
    public_id: slug,
    overwrite: true,
    resource_type: "image"
  });

  console.log(`Cloudinary uploaded: ${slug}`);

  return uploadResult.secure_url;
};


const createSlug = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const buildContent = (article) => {
  const sections = article.sections.map((section) => `
    <section>
      <h2>${section.heading}</h2>
      <p>${section.body}</p>
    </section>
  `).join("");

  return `
    <article>
      <p>${article.intro}</p>
      ${sections}
      <section>
        <h2>Final Thoughts</h2>
        <p>${article.conclusion}</p>
      </section>
    </article>
  `;
};

const getReadingTime = (content) => {
  const plainText = content.replace(/<[^>]*>/g, " ");
  const wordCount = plainText.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
};

const seedPosts = async () => {
  try {
    await db();

    const authors = [
      "author@gmail.com",
      "author2@gmail.com"
    ];

    for (let authorIndex = 0; authorIndex < authors.length; authorIndex++) {
      const email = authors[authorIndex];

      const author = await User.findOne({
        email: email.toLowerCase(),
        role: "author",
        isBlocked: false
      });

      if (!author) {
        throw new Error(`Active author account not found: ${email}`);
      }

      const authorArticles = articles.slice(
        authorIndex * 10,
        authorIndex * 10 + 10
      );

      let inserted = 0;
      let updated = 0;

for (const article of authorArticles) {
  const slug = `${createSlug(article.title)}-${author._id
    .toString()
    .slice(-6)}`;

  const content = buildContent(article);

  // Get correct image for this article
  const articleIndex = articles.indexOf(article);
  const imageUrl = coverImages[articleIndex];

  if (!imageUrl) {
    throw new Error(`Image URL missing: ${article.title}`);
  }

  // Download image and upload to Cloudinary
  const coverImage = await downloadAndUploadImage(
    imageUrl,
    slug
  );

  // Check existing post
  const existingPost = await Post.findOne({ slug });

  await Post.findOneAndUpdate(
    { slug },
    {
      $set: {
        title: article.title,
        slug,
        description: article.description,
        content,
        tags: article.tags,
        author: author._id,
        status: "published",
        readingTime: getReadingTime(content),
        coverImage
      },
      $setOnInsert: {
        views: 0
      }
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  if (existingPost) {
    updated++;
  } else {
    inserted++;
  }

  console.log(`Completed: ${article.title}`);
}

      console.log(`${email}: ${inserted} inserted, ${updated} updated.`);
    }

    console.log("Successfully seeded 20 professional demo articles.");
  } catch (error) {
    console.error("Post seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedPosts();
