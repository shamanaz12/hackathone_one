# Data Model: AI-Native Textbook Generation

## Textbook Chapter
- **name**: string - The name of the chapter
- **title**: string - The display title of the chapter
- **content**: Markdown string - The main content of the chapter
- **sections**: Array<Section> - List of sections within the chapter
- **interactiveElements**: Array<InteractiveElement> - List of interactive elements in the chapter
- **learningObjectives**: Array<string> - List of learning objectives for the chapter
- **prerequisites**: Array<string> - List of prerequisites for the chapter

## Section
- **id**: string - Unique identifier for the section
- **title**: string - The title of the section
- **content**: Markdown string - The content of the section
- **type**: enum (text, code, diagram, exercise, quiz) - The type of content in the section

## InteractiveElement
- **id**: string - Unique identifier for the element
- **type**: enum (codeRunner, diagram, simulation, exercise, quiz) - The type of interactive element
- **props**: Object - Configuration properties for the element
- **description**: string - Description of what the element does

## NavigationItem
- **id**: string - Unique identifier for the navigation item
- **title**: string - The display title for navigation
- **path**: string - The URL path to the content
- **children**: Array<NavigationItem> - Sub-items in the navigation hierarchy
- **previous**: NavigationItem - Link to the previous item (optional)
- **next**: NavigationItem - Link to the next item (optional)

## Validation Rules
- Each chapter must have a unique name
- Each section within a chapter must have a unique ID
- Chapter content must be valid Markdown
- Learning objectives must be non-empty
- Navigation paths must be valid URLs
- Interactive elements must have valid configuration

## State Transitions
- Draft → Review: When content is initially created
- Review → Approved: When content passes quality review
- Approved → Published: When content is made available in the textbook
- Published → Archived: When content is deprecated (rare)