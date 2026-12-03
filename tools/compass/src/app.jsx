        const { useState, useMemo, useEffect, useRef } = React;

        // --- Icons ---
        const Icon = ({ path, className, size = 24 }) => (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{path}</svg>
        );
        const Icons = {
            Target: (props) => <Icon {...props} path={<><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>} />,
            Activity: (props) => <Icon {...props} path={<><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></>} />,
            TrendingUp: (props) => <Icon {...props} path={<><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>} />,
            Layers: (props) => <Icon {...props} path={<><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>} />,
            BookOpen: (props) => <Icon {...props} path={<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></>} />,
            Radar: (props) => <Icon {...props} path={<><path d="M12 12m-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0"/><path d="M12 12v8"/><path d="M16 9l-4 3"/><path d="M20.5 3.5L12 12"/></>} />,
            CheckCircle: (props) => <Icon {...props} path={<><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>} />,
            AlertCircle: (props) => <Icon {...props} path={<><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>} />,
            Info: (props) => <Icon {...props} path={<><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>} />,
            ChevronRight: (props) => <Icon {...props} path={<><polyline points="9 18 15 12 9 6"/></>} />,
            ShieldCheck: (props) => <Icon {...props} path={<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></>} />,
            Award: (props) => <Icon {...props} path={<><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></>} />,
            AlertTriangle: (props) => <Icon {...props} path={<><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>} />,
            HelpCircle: (props) => <Icon {...props} path={<><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></>} />,
            Lightbulb: (props) => <Icon {...props} path={<><line x1="9" y1="18" x2="15" y2="18"/><line x1="10" y1="22" x2="14" y2="22"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 9.5 6 4.65 4.65 0 0 0 7.5 11.5c.36.96.84 1.72 1.41 2.5"/></>} />,
            ArrowRight: (props) => <Icon {...props} path={<><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>} />,
            Users: (props) => <Icon {...props} path={<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>} />,
            FileText: (props) => <Icon {...props} path={<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></>} />,
            Save: (props) => <Icon {...props} path={<><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></>} />,
            Upload: (props) => <Icon {...props} path={<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></>} />,
            Printer: (props) => <Icon {...props} path={<><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></>} />,
            Compass: (props) => <Icon {...props} path={<><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></>} />,
            Zap: (props) => <Icon {...props} path={<><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></>} />,
            TrendingDown: (props) => <Icon {...props} path={<><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></>} />,
            Shield: (props) => <Icon {...props} path={<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>} />,
            ClipboardCheck: (props) => <Icon {...props} path={<><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="m9 14 2 2 4-4"/></>} />
        };

        // --- SKILLS & HIERARCHY ---
        const SKILLS_LIST = [
            // Level 1: Foundations (Information In)
            { id: 'scope', category: 'Foundations', name: 'Scope & BEP Understanding', hierarchyLevel: 1, verificationPrompt: "Can you cite the specific naming conventions and LOD requirements from the BIM Execution Plan for this project?" },
            { id: 'plans', category: 'Foundations', name: 'Contract Drawing Interpretation', hierarchyLevel: 1, verificationPrompt: "Can you identify constructability issues (e.g., steel blocking duct/pipe path) just by reviewing the 2D contract PDFs?" },
            { id: 'specs', category: 'Foundations', name: 'Specification Navigation', hierarchyLevel: 1, verificationPrompt: "Do you know exactly where to find the 'Approved Manufacturers' and 'Pressure Class / Piping Schedule' tables in the spec book?" },
            { id: 'duct_stds', category: 'Foundations', name: 'Material Matrix / SMACNA Navigation', hierarchyLevel: 1, verificationPrompt: "Can you decode your shop's duct construction sheet names (shape, material, pressure class) AND navigate the piping material matrix to find the system specification for a given piping system?" },
            { id: 'file_mgmt', category: 'Foundations', name: 'File Management & Cloud', hierarchyLevel: 1, verificationPrompt: "Can you navigate BIM 360/ACC to find the latest background models and verify they are consumed correctly?" },

            // Level 2: Management
            { id: 'deliv_sched', category: 'Management', name: 'Reverse Scheduling', hierarchyLevel: 2, verificationPrompt: "Can you calculate the 'Start Detailing' date by working backwards from the 'Hang Date' including spool and fab time?" },
            { id: 'task_mgmt', category: 'Management', name: 'Task List & Prioritization', hierarchyLevel: 2, verificationPrompt: "Do you use a structured tool (Outlook Tasks/Planner) to track deliverables, or do you rely on memory?" },
            { id: 'matrices', category: 'Management', name: 'Material Matrix & Duct Construction Standards', hierarchyLevel: 2, verificationPrompt: "Can you cross-reference the piping material matrix (pipe type, fittings, joints, insulation by system) AND Duct Construction Standards (gauge, seam, reinforcement by pressure class) with specs and submittals to verify correct materials are modeled?" },
            { id: 'team_growth', category: 'Management', name: 'Peer Review & Growth', hierarchyLevel: 2, verificationPrompt: "Do you actively review other detailers' work before it goes to the shop to catch errors they might have missed?" },
            { id: 'rfi_track', category: 'Management', name: 'RFI & Change Tracking', hierarchyLevel: 2, verificationPrompt: "Can you track which RFIs are 'Blockers' versus 'Info Only' and reflect their status in the model?" },

            // Level 3: Communication
            { id: 'rfi_write', category: 'Communication', name: 'Technical RFI Writing', hierarchyLevel: 3, verificationPrompt: "Can you write an RFI that proposes a cost-saving solution rather than just asking 'what do I do'?" },
            { id: 'ext_coord', category: 'Communication', name: 'External Coordination (Meetings)', hierarchyLevel: 3, verificationPrompt: "Can you confidently negotiate space claims with Electrical/Fire Protection trades in a coordination meeting?" },
            { id: 'field_loop', category: 'Communication', name: 'Field Feedback Loop', hierarchyLevel: 3, verificationPrompt: "When the field calls with an issue, can you translate that verbal feedback into a model correction and lessons learned?" },
            { id: 'submittals', category: 'Communication', name: 'Submittal Review', hierarchyLevel: 3, verificationPrompt: "Can you catch discrepancies between the approved equipment submittals and the architectural contract drawings?" },
            { id: 'internal_ops', category: 'Communication', name: 'Internal Ops Handoff', hierarchyLevel: 3, verificationPrompt: "Can you clearly communicate 'Hold' areas to the Shop Foreman to prevent fabrication of risky sections?" },

            // Level 4: Primary BIM
            { id: 'view_templ', category: 'Primary BIM', name: 'View Templates & Filters', hierarchyLevel: 4, verificationPrompt: "Can you create a View Filter to color-code ductwork/piping based on a custom 'Status' parameter?" },
            { id: 'modeling', category: 'Primary BIM', name: 'Advanced Modeling Techniques', hierarchyLevel: 4, verificationPrompt: "Can you model a sloped pipe/duct system with correct fitting angles that maintains connectivity when modified?" },
            { id: 'families', category: 'Primary BIM', name: 'System Families Creation', hierarchyLevel: 4, verificationPrompt: "Can you configure routing preferences for a new piping/duct system type to auto-populate the correct elbows and tees?" },
            { id: 'navis_clash', category: 'Primary BIM', name: 'Navisworks Clash Detective', hierarchyLevel: 4, verificationPrompt: "Can you set up a Clash Test with tolerance rules to ignore false positives (like flex duct touching a wall)?" },
            { id: 'navis_view', category: 'Primary BIM', name: 'Navisworks Viewpoints/Redlines', hierarchyLevel: 4, verificationPrompt: "Can you save and organize viewpoints with tags/comments to effectively communicate clashes to other trades?" },
            { id: 'sheet_set', category: 'Primary BIM', name: 'Sheet Set Organization', hierarchyLevel: 4, verificationPrompt: "Can you use Browser Organization and Project Parameters to automatically sort sheets by Phase and Level?" },

            // Level 5: Ancillary BIM
            { id: 'si_tools', category: 'Ancillary BIM', name: 'SI-Tools / Fab Add-ins', hierarchyLevel: 5, verificationPrompt: "Can you use SI-Tools to renumber spools and export .MAJ/.PCF files for the plasma table/pipe cutter?" },
            { id: 'complex_rfa', category: 'Ancillary BIM', name: 'Parametric Family Creation', hierarchyLevel: 5, verificationPrompt: "Can you build a nested family with formulas (e.g., IF statements) to control geometry visibility based on size?" },
            { id: 'trimble', category: 'Ancillary BIM', name: 'GIS / GPS Point Layout', hierarchyLevel: 5, verificationPrompt: "Can you export a CSV for the Total Station that correctly separates Hanger points from Sleeve points?" },
            { id: 'scan_data', category: 'Ancillary BIM', name: 'Scan-to-BIM Manipulation', hierarchyLevel: 5, verificationPrompt: "Can you link a ReCap point cloud and effectively section it to model existing conditions accurately?" },
            { id: 'productivity_tools', category: 'Ancillary BIM', name: 'Productivity Tools (pyRevit/Dataflow)', hierarchyLevel: 5, verificationPrompt: "Can you effectively utilize pyRevit, Naviate Dataflow PowerShell scripts, EF/JO/RF Tools, or custom buttons to automate repetitive tasks like sheet creation or renumbering?" },
            { id: 'survey_control', category: 'Ancillary BIM', name: 'Total Station Points (Survey Control)', hierarchyLevel: 5, verificationPrompt: "Can you distinguish between Internal Origin, Project Base Point, and Survey Point, and set up Shared Coordinates for accurate field layout?" },
            { 
                id: 'ifc_exchange', 
                category: 'Ancillary BIM', 
                name: 'IFC Data Exchange (Total Station)', 
                hierarchyLevel: 5, 
                verificationPrompt: "Can you execute the precise IFC export workflow for Total Station layout: setting the view to Orthographic, selecting 'Shared Coordinates', and enabling 'Use active view when creating geometry' in the Modify Setup options?" 
            },
            { id: 'dwg_export', category: 'Ancillary BIM', name: 'DWG Export Standards', hierarchyLevel: 5, verificationPrompt: "Can you configure DWG export settings to map Revit categories to specific CAD layer standards and export using Shared Coordinates?" },
            { id: 'csv_data', category: 'Ancillary BIM', name: 'CSV Data Extraction', hierarchyLevel: 5, verificationPrompt: "Can you create a clean Schedule for CSV export, managing field delimiters and ensuring data integrity for downstream use?" },

            // Level 6: Innovation
            { id: 'workflow_dev', category: 'Innovation', name: 'Workflow Innovation', hierarchyLevel: 6, verificationPrompt: "Have you created a new SOP or workflow that saved the team measurable hours, and documented it?" },
            { id: 'lean_const', category: 'Innovation', name: 'LEAN Construction Principles', hierarchyLevel: 6, verificationPrompt: "Can you identify 'Waste' in the detailing process (e.g., over-processing LOD) and eliminate it?" },
            { id: 'roi_analysis', category: 'Innovation', name: 'Diminishing ROI Strategy', hierarchyLevel: 6, verificationPrompt: "Can you determine exactly when to stop modeling detail because it no longer adds value to the shop or field?" },
            { id: 'adv_reporting', category: 'Innovation', name: 'Advanced Reporting (Pivot Tables)', hierarchyLevel: 6, verificationPrompt: "Can you export BIM data to Excel and use Pivot Tables to analyze BOM variances between estimation and detailing?" },
            { id: 'mentorship', category: 'Innovation', name: 'Active Mentorship', hierarchyLevel: 6, verificationPrompt: "Are you currently training a Level 1 or 2 detailer, actively transferring your knowledge to the next generation?" },
        ];

        const HIERARCHY_LEVELS = [
            { 
                level: 6, 
                color: 'bg-[#45B3C9]', 
                textColor: 'text-cyan-700', 
                hex: '#45B3C9',
                needs: ['Workflow Creation', 'Innovation: leaner ways to do any task, shared with all partners'],
                title: 'Innovation & Strategy', 
                subtitle: 'The "Thinker" Phase',
                mission: "Define the Future",
                items: ['Workflow Creation', 'LEAN Principles', 'ROI Analysis', 'Mentorship', 'Advanced Reporting'] 
            },
            { 
                level: 5, 
                color: 'bg-[#6BB33F]', 
                textColor: 'text-green-700', 
                hex: '#6BB33F',
                needs: ['Ancillary BIM Software Knowledge: in-house add-ins, third-party add-ins, simple families, complex families'],
                title: 'Ancillary BIM Tools', 
                subtitle: 'The "Specialist" Phase',
                mission: "Amplify Output",
                items: ['SI-Tools/Fab Parts', 'Parametric Families', 'GIS / GPS Layout', 'Scan-to-BIM', 'pyRevit/Naviate Dataflow'] 
            },
            { 
                level: 4, 
                color: 'bg-[#E9A92B]', 
                textColor: 'text-amber-700', 
                hex: '#E9A92B',
                needs: ['Primary BIM Software Knowledge', 'Communication Software Knowledge'],
                title: 'Primary BIM (Revit/Navis)', 
                subtitle: 'The "Operator" Phase',
                mission: "Execute with Precision",
                items: ['Revit Mastery', 'Navisworks Clashing', 'System Families', 'View Templates', 'Sheet Management'] 
            },
            { 
                level: 3, 
                color: 'bg-[#E8762F]', 
                textColor: 'text-orange-700', 
                hex: '#E8762F',
                needs: ['Exterior Project Cooperation (GC and trade partners)', 'Internal Ops Communication/Feedback', 'Field Leadership Communication/Feedback', 'Submittals'],
                title: 'Communication', 
                subtitle: 'The "Connector" Phase',
                mission: "Bridge the Gap",
                items: ['RFI Writing', 'Coordination Meetings', 'Field Feedback', 'Submittals', 'Internal Ops'] 
            },
            { 
                level: 2, 
                color: 'bg-[#C8322B]', 
                textColor: 'text-red-700', 
                hex: '#C8322B',
                needs: ['BIM Schedule', 'Task List', 'Detailing Deliverables Schedule', 'Material Matrices', 'Open/Growth/Team Mindset'],
                title: 'Management & Org', 
                subtitle: 'The "Planner" Phase',
                mission: "Organize the Chaos",
                items: ['Reverse Scheduling', 'Task Management', 'Material & Duct Standards', 'Team Mindset', 'Change Tracking'] 
            },
            { 
                level: 1, 
                color: 'bg-[#5B2DB0]', 
                textColor: 'text-purple-800', 
                hex: '#5B2DB0',
                needs: ['Scope', 'BIM Execution Plan', 'Specifications and Drawings'],
                title: 'Foundations', 
                subtitle: 'The "Grounding" Phase',
                mission: "Build the Bedrock",
                items: ['Scope & BEP', 'Drawing Interpretation', 'Specs Navigation', 'Material Matrix / SMACNA', 'File Management'] 
            }
        ];

        // --- LAYER NARRATIVE SYSTEM (5 Tiers × 6 Levels × Passion Variations) ---
        const LAYER_NARRATIVES = {
            // Expertise tier definitions (5 tiers)
            tiers: {
                mastery: { min: 4.5, title: "Mastery", color: "bg-emerald-100 border-emerald-300 text-emerald-800", icon: "🏆" },
                proficient: { min: 4.0, title: "Proficient", color: "bg-green-100 border-green-200 text-green-800", icon: "✅" },
                competent: { min: 3.0, title: "Competent", color: "bg-blue-100 border-blue-200 text-blue-800", icon: "📊" },
                developing: { min: 2.0, title: "Developing", color: "bg-amber-100 border-amber-200 text-amber-800", icon: "📈" },
                foundational: { min: 0, title: "Foundational", color: "bg-orange-100 border-orange-200 text-orange-800", icon: "🔨" }
            },
            
            // Level-specific messages for each tier
            levelMessages: {
                6: { // Innovation & Strategy
                    mastery: "You are a thought leader in detailing innovation. Your workflows, LEAN implementations, and mentorship define best practices. You shape the future of the trade.",
                    proficient: "You consistently create new workflows and mentor others effectively. Your ROI analysis skills help justify investments in technology and process improvement.",
                    competent: "You understand LEAN principles and can analyze ROI. Continue developing your ability to create and document new workflows that others can follow.",
                    developing: "You're beginning to think beyond daily tasks. Focus on documenting one workflow improvement and understanding basic LEAN concepts like waste identification.",
                    foundational: "Innovation comes after mastering execution. Focus on Levels 1-4 first: you need strong fundamentals before you can meaningfully improve processes."
                },
                5: { // Ancillary BIM Tools
                    mastery: "You are the go-to expert for specialized BIM tools. Your parametric families, GPS exports, and automation scripts are production-grade and used across projects.",
                    proficient: "You effectively leverage SI-Tools, pyRevit, Naviate Dataflow, and GPS layout. Your parametric families work reliably. Focus on documenting your methods for others.",
                    competent: "You can use most ancillary tools when needed. Deepen your expertise in one specialty area (parametric families, GPS layout, or automation) to become the team resource.",
                    developing: "You're aware of specialized tools but need more hands-on practice. Pick one tool (SI-Tools or GPS export) and use it on your next project from start to finish.",
                    foundational: "Specialized tools amplify core skills: master Primary BIM (Level 4) first. Attempting advanced tools without Revit proficiency creates frustration and errors."
                },
                4: { // Primary BIM (Revit/Navis)
                    mastery: "Your Revit and Navisworks skills are elite. View templates, system families, and clash detection are second nature. You're the person called for the hardest modeling challenges.",
                    proficient: "You model quickly and accurately with proper templates and families. Your Navisworks clash tests are well-organized. Refine edge cases and mentor others.",
                    competent: "You can produce coordination-ready models independently. Focus on speed optimization, better view template usage, and more sophisticated clash test setups.",
                    developing: "You understand the basics but need more repetition. Model every day: speed and accuracy come from volume. Learn one new Revit feature each week.",
                    foundational: "This is your core production skill: prioritize it. Without solid Revit fundamentals, you cannot contribute meaningfully to project delivery."
                },
                3: { // Communication
                    mastery: "You are the consummate communicator. RFIs get approved, coordination meetings run smoothly when you lead, and field issues get resolved quickly through your interventions.",
                    proficient: "You write clear, solution-oriented RFIs and handle coordination meetings confidently. Your field feedback loop is effective. Polish your internal ops handoffs.",
                    competent: "You communicate adequately but could be more proactive. Focus on writing RFIs that propose solutions, not just ask questions. Prepare more for coordination meetings.",
                    developing: "You tend to work in isolation. Start attending coordination meetings as an observer, then participant. Practice writing one RFI per week with your lead's review.",
                    foundational: "Communication connects your work to the project. Without it, even perfect models fail. Shadow a senior detailer in their next coordination meeting."
                },
                2: { // Management & Org
                    mastery: "Your organizational systems are exemplary. Reverse scheduling, task tracking, and material matrix and duct standards navigation are seamless. Others look to your methods as templates.",
                    proficient: "You manage your workload effectively with structured task lists and good schedule awareness. Your standards navigation is reliable. Systematize your methods for the team.",
                    competent: "You're organized enough to meet deadlines but reactive rather than proactive. Build a consistent daily review habit and deeper familiarity with the piping material matrix.",
                    developing: "Organization is inconsistent: some weeks are controlled, others chaotic. Implement one simple system (task list or reverse schedule) and stick with it for 30 days.",
                    foundational: "Without organization, your technical skills are underutilized. Start with a simple to-do list reviewed daily. Ask your lead for the project schedule."
                },
                1: { // Foundations
                    mastery: "You are the guardian of standards. Your BEP knowledge, spec navigation, and material matrix and SMACNA expertise make you the final authority on 'what should we build?' questions.",
                    proficient: "You confidently navigate specs, BEPs, and standards documents. You catch scope issues early. Continue deepening knowledge of edge cases and exceptions.",
                    competent: "You know where to find information but sometimes miss nuances. Spend more time with the piping material matrix and Duct Construction sheets until they're memorized.",
                    developing: "Foundations require deliberate study. Read 5 pages of specs daily. Learn your shop's duct construction sheet naming convention. Ask questions constantly.",
                    foundational: "This is the bedrock: everything else depends on it. If you don't know what to build, modeling skills are worthless. Prioritize this above all else."
                }
            },
            
            // Passion/Expertise gap modifiers (appended to base message)
            gapModifiers: {
                // Passion significantly exceeds expertise (passion > expertise + 2)
                veryEager: {
                    threshold: 2,
                    direction: 'passion',
                    messages: {
                        6: "🔥 Your passion for innovation far exceeds your current skill: channel this energy into structured learning. Find a mentor who can guide your enthusiasm.",
                        5: "🔥 You're highly motivated to master specialized tools. This drive will accelerate learning: pair with an expert and absorb everything you can.",
                        4: "🔥 Your enthusiasm for BIM significantly outpaces your current ability. Great news: passion-driven practice builds skills fastest. Model something every single day.",
                        3: "🔥 You genuinely want to communicate and coordinate. This soft-skill passion is rare and valuable: lean into it. Volunteer for meeting facilitation.",
                        2: "🔥 You're eager to be organized but haven't built the systems yet. Your motivation is the hardest part: now just implement one method consistently.",
                        1: "🔥 Your passion for fundamentals is the mark of a true professional. Many skip this; you won't. Study the standards deeply: this foundation will serve you for decades."
                    }
                },
                // Passion moderately exceeds expertise (passion > expertise + 1)
                eager: {
                    threshold: 1,
                    direction: 'passion',
                    messages: {
                        6: "📈 Your interest in innovation exceeds current ability: you're ready to grow. Propose one small workflow improvement to your lead this month.",
                        5: "📈 You're motivated to learn specialized tools. This interest predicts rapid skill development: request training or shadowing opportunities.",
                        4: "📈 Your BIM enthusiasm will fuel rapid improvement. Set a 90-day skill goal and track progress weekly.",
                        3: "📈 You want to communicate more than you currently do. Ask to take point on the next RFI or coordination item: growth comes from doing.",
                        2: "📈 You're interested in being more organized. Convert that interest into one new habit this week: morning task review or end-of-day planning.",
                        1: "📈 You value fundamentals more than your current knowledge reflects. Perfect attitude: now invest the study time to match passion with expertise."
                    }
                },
                // Aligned (within ±1)
                aligned: {
                    threshold: 1,
                    direction: 'aligned',
                    messages: {
                        6: "✨ Your passion and expertise in innovation are well-aligned. This equilibrium supports sustainable contribution: maintain it through varied challenges.",
                        5: "✨ Good alignment between interest and skill in specialized tools. This balance prevents burnout while enabling continued growth.",
                        4: "✨ Your BIM passion matches your ability: a healthy state for sustainable production. Keep challenging yourself to prevent stagnation.",
                        3: "✨ Communication skills and interest are aligned. This authenticity makes your interactions effective: people sense genuine engagement.",
                        2: "✨ Organizational skill and interest are balanced. You're not forcing yourself to be organized: it's becoming natural.",
                        1: "✨ Your passion for fundamentals matches your knowledge. This alignment means you'll maintain and deepen these skills over time."
                    }
                },
                // Expertise moderately exceeds passion (expertise > passion + 1)
                dutiful: {
                    threshold: 1,
                    direction: 'expertise',
                    messages: {
                        6: "⚖️ You're skilled at innovation but it doesn't excite you. Rely on discipline and recognize this work's value even without passion.",
                        5: "⚖️ You've developed specialized tool skills but don't love using them. Consider delegating when possible, or find new challenges within the domain.",
                        4: "⚖️ BIM production is a strength but not a passion. That's sustainable if you find meaning in other aspects: coordination, mentorship, or field impact.",
                        3: "⚖️ You communicate competently but don't enjoy it. Streamline with templates and checklists to reduce the energy drain.",
                        2: "⚖️ Organization is a developed skill but not intrinsically rewarding. Automate what you can: your discipline built these systems, now let them run.",
                        1: "⚖️ You know the standards but studying them feels like a chore. That's okay: use quick-reference sheets to maintain knowledge without constant deep study."
                    }
                },
                // Expertise significantly exceeds passion (expertise > passion + 2)
                burnout: {
                    threshold: 2,
                    direction: 'expertise',
                    messages: {
                        6: "🔥 Burnout Risk: You're skilled at innovation but have lost enthusiasm. Delegate innovation tasks when possible, or take a break to rediscover what originally excited you.",
                        5: "🔥 Burnout Risk: High skill but low passion in specialized tools. You may be the team expert by default, not choice. Discuss role adjustment with your lead.",
                        4: "🔥 Burnout Risk: Strong BIM skills but declining interest is a serious warning sign. Seek variety: different project types, mentorship roles, or tool exploration.",
                        3: "🔥 Burnout Risk: You're competent at communication but dread it. Protect your energy by batching communication tasks and setting boundaries on meeting overload.",
                        2: "🔥 Burnout Risk: You've built organizational systems but maintaining them feels draining. Simplify ruthlessly: complexity you don't enjoy will eventually collapse.",
                        1: "🔥 Burnout Risk: Strong fundamentals knowledge but zero passion is unusual and concerning. You may be ready for a role change: discuss career direction with your lead."
                    }
                }
            },
            
            // Function to get the appropriate tier
            getTier: function(avgExpertise) {
                if (avgExpertise >= this.tiers.mastery.min) return 'mastery';
                if (avgExpertise >= this.tiers.proficient.min) return 'proficient';
                if (avgExpertise >= this.tiers.competent.min) return 'competent';
                if (avgExpertise >= this.tiers.developing.min) return 'developing';
                return 'foundational';
            },
            
            // Function to get passion/expertise gap modifier
            getGapModifier: function(avgExpertise, avgPassion, levelNum) {
                const gap = avgPassion - avgExpertise;
                
                if (gap >= this.gapModifiers.veryEager.threshold) {
                    return this.gapModifiers.veryEager.messages[levelNum];
                } else if (gap >= this.gapModifiers.eager.threshold) {
                    return this.gapModifiers.eager.messages[levelNum];
                } else if (gap <= -this.gapModifiers.burnout.threshold) {
                    return this.gapModifiers.burnout.messages[levelNum];
                } else if (gap <= -this.gapModifiers.dutiful.threshold) {
                    return this.gapModifiers.dutiful.messages[levelNum];
                } else {
                    return this.gapModifiers.aligned.messages[levelNum];
                }
            },
            
            // Main function to get complete narrative
            getNarrative: function(levelNum, avgExpertise, avgPassion) {
                const tier = this.getTier(avgExpertise);
                const tierInfo = this.tiers[tier];
                const baseMessage = this.levelMessages[levelNum][tier];
                const gapModifier = this.getGapModifier(avgExpertise, avgPassion, levelNum);
                
                return {
                    title: tierInfo.title,
                    color: tierInfo.color,
                    icon: tierInfo.icon,
                    baseMessage: baseMessage,
                    gapModifier: gapModifier,
                    tier: tier
                };
            }
        };

        // --- COMPLETE ADVICE DATABASE ---
        const ADVICE_DB = {
            6: { // Innovation
                4.5: [
                    { type: 'Mentoring', text: "Host a monthly 'Innovation Lab' where you deconstruct a recent complex problem for the junior team." },
                    { type: 'Innovation', text: "Prototype a pyRevit script or Naviate Dataflow PowerShell to automate the most tedious task identified in the last retrospective." },
                    { type: 'Legacy', text: "Write a white paper or internal wiki article on 'The Future of our Workflow' to solidify your legacy." },
                    { type: 'Inspiration', text: "Attend a non-construction tech conference (gaming, data science) and bring back one applicable concept." },
                    { type: 'Pivot', text: "Rotate into an Estimating or Pre-Construction role for 1 week to identify upstream data gaps." }
                ],
                3.5: [
                    { type: 'Innovation', text: "Identify one repetitive task and research if a plugin exists or if a simple macro can solve it." },
                    { type: 'Mentoring', text: "Take a Level 3 detailer under your wing for a specific complex system (e.g., Medical Gas or High-Pressure Duct)." },
                    { type: 'Analysis', text: "Use model data to compare estimated BOMs vs. actual detailed BOMs to find variance patterns." },
                    { type: 'Cultivation', text: "Lead a 'Post-Mortem' meeting after a project phase to capture lessons learned objectively." }
                ],
                2.5: [
                    { type: 'Learning', text: "Focus on mastering the 'Why' behind the workflows you currently use. Ask 'Why?' five times." },
                    { type: 'Reflection', text: "Ask yourself: 'Could this task be done faster?' If yes, research how before starting." },
                    { type: 'Cultivation', text: "Start documenting your personal workflows. This is the first step toward creating SOPs." }
                ],
                1.0: [
                    { type: 'Learning', text: "Observe the senior detailers. What tools are they using that you aren't?" },
                    { type: 'Reflection', text: "Don't try to invent new wheels yet. Focus on mastering the existing standard perfectly." },
                    { type: 'Focus', text: "Identify the 'Waste' in your own day. Where do you get stuck? Write it down." }
                ]
            },
            5: { // Ancillary BIM
                4.5: [
                    { type: 'Mastery', text: "Create a custom pyRevit toolbar with your most-used automation scripts, document it for the team." },
                    { type: 'Teaching', text: "Train two colleagues on point cloud manipulation - spread the capability across the team." },
                    { type: 'Innovation', text: "Explore pyRevit or Naviate Dataflow for automating hanger placement or spool renumbering workflows." },
                    { type: 'Integration', text: "Develop a standardized IFC export template that works for all Total Station brands." }
                ],
                3.5: [
                    { type: 'Skill', text: "Master the SI-Tools export settings - understand every checkbox in the MAJ/PCF export dialog." },
                    { type: 'Practice', text: "Set up a test model to experiment with parametric family formulas - break things to learn." },
                    { type: 'Coordination', text: "Work with the field superintendent to validate your GPS point accuracy on the next install." }
                ],
                2.5: [
                    { type: 'Learning', text: "Shadow someone experienced in Scan-to-BIM for a full day on an existing conditions project." },
                    { type: 'Basics', text: "Learn the difference between Internal Origin, Project Base Point, and Survey Point - it's critical." },
                    { type: 'Practice', text: "Export a simple CSV schedule and open it in Excel - understand how data flows out of Revit." }
                ],
                1.0: [
                    { type: 'Foundation', text: "Focus on mastering Primary BIM (Level 4) before diving into specialized tools." },
                    { type: 'Exposure', text: "Ask to sit in when someone is doing a GPS point export - just observe the process." },
                    { type: 'Research', text: "Read one article about prefabrication technology and how BIM data feeds the shop." }
                ]
            },
            4: { // Primary BIM
                4.5: [
                    { type: 'Excellence', text: "Create a 'Revit Tips' video series for the team - teach your advanced modeling shortcuts." },
                    { type: 'Quality', text: "Develop a comprehensive View Template library with standardized filters for all project phases." },
                    { type: 'Leadership', text: "Lead the next Navisworks coordination session - take ownership of the clash resolution process." },
                    { type: 'Optimization', text: "Audit your most-used families and optimize them for performance and accuracy." }
                ],
                3.5: [
                    { type: 'Skill', text: "Practice complex slope modeling - create a test file with pitched drainage and verify connectivity." },
                    { type: 'Organization', text: "Set up Browser Organization schemes that match your company's sheet naming standards." },
                    { type: 'Collaboration', text: "Learn to create Navisworks search sets and selection sets for efficient clash grouping." }
                ],
                2.5: [
                    { type: 'Practice', text: "Model one system per week from scratch using only keyboard shortcuts - build muscle memory." },
                    { type: 'Understanding', text: "Study how View Templates inherit properties - create one filter and apply it to multiple views." },
                    { type: 'Exposure', text: "Run a clash detection in Navisworks on a small model - get comfortable with the interface." }
                ],
                1.0: [
                    { type: 'Basics', text: "Complete an online Revit MEP fundamentals course - Autodesk offers free learning paths." },
                    { type: 'Practice', text: "Practice pipe and duct routing in a blank file for 30 minutes daily." },
                    { type: 'Shadowing', text: "Watch a senior detailer model for 2 hours. Take notes on their process, not just the result." },
                    { type: 'Foundation', text: "Learn the System Browser vs. Project Browser - understand how MEP systems are organized." }
                ]
            },
            3: { // Communication
                4.5: [
                    { type: 'Leadership', text: "Volunteer to lead the next coordination meeting - own the agenda and follow-up actions." },
                    { type: 'Mentoring', text: "Coach a junior detailer on RFI writing - review their drafts before submission." },
                    { type: 'Process', text: "Create an RFI template with a 'Proposed Solution' section that becomes the team standard." },
                    { type: 'Bridge', text: "Establish a weekly check-in with the lead field foreman to prevent 80% of field calls." }
                ],
                3.5: [
                    { type: 'Skill', text: "Practice writing RFIs that propose solutions, not just questions - add value with every submission." },
                    { type: 'Preparation', text: "Before coordination meetings, prepare 3 talking points and backup visuals for your claims." },
                    { type: 'Documentation', text: "Create a 'Lessons Learned' document after each major field issue - build institutional knowledge." }
                ],
                2.5: [
                    { type: 'Growth', text: "Attend coordination meetings as an observer - take notes on how seniors negotiate space claims." },
                    { type: 'Practice', text: "Review 5 past RFIs and identify which ones got fast responses vs. slow - learn what works." },
                    { type: 'Feedback', text: "Ask the field superintendent what communication format works best for them." }
                ],
                1.0: [
                    { type: 'Learning', text: "Read one RFI per day from the project log - understand what questions get asked and why." },
                    { type: 'Shadowing', text: "Sit in on a coordination meeting without speaking - just absorb the dynamics." },
                    { type: 'Basics', text: "Learn the difference between Submittals, RFIs, and ASIs - understand the documentation hierarchy." },
                    { type: 'Connection', text: "Introduce yourself to the field foreman - one conversation builds future communication trust." }
                ]
            },
            2: { // Management
                4.5: [
                    { type: 'Leadership', text: "Create a department-wide task tracking system using Planner or a similar tool." },
                    { type: 'Strategy', text: "Develop a 'Reverse Schedule Calculator' spreadsheet that automates start-date calculations." },
                    { type: 'Quality', text: "Implement a peer review checklist that becomes the standard QC gate before shop release." },
                    { type: 'Mentoring', text: "Train others on navigating the piping material matrix and Duct Construction Standards - systematize how to look up materials by system and pressure class." }
                ],
                3.5: [
                    { type: 'Skill', text: "Build a personal task list with priorities - review it every morning and update every evening." },
                    { type: 'Process', text: "Study the piping material matrix and Duct Construction Standards for your current project - cross-reference system IDs and pressure classes with specs." },
                    { type: 'Tracking', text: "Develop a simple RFI tracking log that shows status, blockers, and model impact." }
                ],
                2.5: [
                    { type: 'Habit', text: "Start each day by listing your top 3 priorities - don't start work until they're written down." },
                    { type: 'Learning', text: "Ask a PM to walk you through the project schedule - understand how your work fits the timeline." },
                    { type: 'Practice', text: "Calculate one reverse schedule manually - work back from install date to understand the flow." },
                    { type: 'Study', text: "Learn to read the piping material matrix (system, ID, pipe, fittings, joint) and Duct Construction Standards (gauge, seam, reinforcement columns)." }
                ],
                1.0: [
                    { type: 'Foundation', text: "Set up Outlook Tasks or a simple to-do list - stop relying on memory for deadlines." },
                    { type: 'Awareness', text: "Ask your lead: 'What date does the shop need this?' - understand downstream dependencies." },
                    { type: 'Basics', text: "Learn to read a project schedule - identify milestones that affect your detailing deadlines." },
                    { type: 'Habit', text: "Create a folder structure for your projects - consistent organization prevents lost work." },
                    { type: 'Standards', text: "Ask your lead where to find the piping material matrix and Duct Construction Standards for your project." }
                ]
            },
            1: { // Foundations
                4.5: [
                    { type: 'Mentoring', text: "Create a 'Contract Review Checklist' for new detailers to catch scope gaps early." },
                    { type: 'Mastery', text: "Become the team's go-to person for spec interpretation - offer to review others' spec questions." },
                    { type: 'Documentation', text: "Document project-specific exceptions that differ from SMACNA/Duct Construction Standards for team reference." }
                ],
                3.5: [
                    { type: 'Skill', text: "Memorize your shop's duct construction sheet naming convention (shape, material, pressure class) and the common system specification IDs in your piping material matrix." },
                    { type: 'Practice', text: "Review contract drawings for 30 minutes before opening Revit - catch issues on paper first." },
                    { type: 'Verification', text: "Double-check BIM 360 sync status daily - don't model on stale backgrounds." }
                ],
                2.5: [
                    { type: 'Learning', text: "Read 5 pages of the project specifications every morning before diving into modeling." },
                    { type: 'Habit', text: "Organize your email folders by project and topic immediately - don't let the inbox overflow." },
                    { type: 'Focus', text: "Don't model a single pipe/duct until you have read the submittal for that system." }
                ],
                1.0: [
                    { type: 'Shadowing', text: "Sit with a senior detailer and watch how they set up their views and navigate files." },
                    { type: 'Safety', text: "Learn the basic naming conventions. Never guess a file name - ask if unsure." },
                    { type: 'Drill', text: "Find the 'Scope of Work' in the contract documents and highlight your responsibilities." },
                    { type: 'Basics', text: "Memorize the 3 most common acronyms used in the BIM Execution Plan (BEP)." },
                    { type: 'Foundation', text: "Spend one hour navigating the spec book - find the MEP-related sections and bookmark them." },
                    { type: 'Orientation', text: "Open the piping material matrix and Duct Construction Standards - understand that these define what you model." }
                ]
            }
        };

        // --- ENHANCED ARCHETYPE DEFINITIONS ---
        // ORDERED combinations: First category is PRIMARY (lead strength), second is SECONDARY (supporting)
        const ORDERED_ARCHETYPE_COMBOS = {
            // Foundations-led combinations
            'Foundations→Management': { t: "The Project Anchor", d: "You lead with technical stability and support it with organizational rigor. You're the bedrock PMs trust for complex, high-risk jobs.", emoji: "⚓" },
            'Foundations→Communication': { t: "The Field Liaison", d: "You lead with spec knowledge and translate it fluently for the field. You're the essential bridge between documentation and installation.", emoji: "🌉" },
            'Foundations→Primary BIM': { t: "The Master Builder", d: "You lead with deep standards knowledge and execute flawlessly in Revit. Your models are accurate because you know exactly what should be built.", emoji: "🏗️" },
            'Foundations→Ancillary BIM': { t: "The Precision Technician", d: "You lead with standards expertise and leverage specialized tools to enforce them. Your fabrication data is bulletproof.", emoji: "🔧" },
            'Foundations→Innovation': { t: "The Practical Innovator", d: "You lead with grounded knowledge and innovate to solve real constructability problems. Your innovations stick because they're rooted in reality.", emoji: "💡" },
            
            // Management-led combinations
            'Management→Foundations': { t: "The Operations Lead", d: "You lead with organizational vision and back it with solid technical knowledge. You keep projects on track because you understand both schedule and substance.", emoji: "📋" },
            'Management→Communication': { t: "The Team Captain", d: "You lead with planning and excel at keeping people aligned. You may not be the fastest modeler, but you multiply everyone else's effectiveness.", emoji: "👔" },
            'Management→Primary BIM': { t: "The Production Manager", d: "You lead with scheduling savvy and can model fast when needed. You're ideal for large-scale efforts requiring both speed and sequence.", emoji: "📊" },
            'Management→Ancillary BIM': { t: "The Process Engineer", d: "You lead with organizational systems and use specialized tools to manage data flow. Spool tracking and database management are your domain.", emoji: "⚙️" },
            'Management→Innovation': { t: "The Agile Lead", d: "You lead with process optimization and constantly experiment with new workflows. You view the department as a machine to be continuously tuned.", emoji: "🔄" },
            
            // Communication-led combinations
            'Communication→Foundations': { t: "The Technical Translator", d: "You lead with communication skills and translate complex specs into clear direction. Engineers and foremen alike understand your explanations.", emoji: "📖" },
            'Communication→Management': { t: "The People Coordinator", d: "You lead with interpersonal skills and keep teams organized. Meeting facilitation and stakeholder management are your strengths.", emoji: "🤝" },
            'Communication→Primary BIM': { t: "The Clash Resolver", d: "You lead with negotiation skills and can model solutions on the fly. You thrive in coordination meetings where conflicts become opportunities.", emoji: "🎯" },
            'Communication→Ancillary BIM': { t: "The Data Translator", d: "You lead with the ability to make complex information accessible. You get data out of models and into the hands of people who need it.", emoji: "📤" },
            'Communication→Innovation': { t: "The Evangelist", d: "You lead with teaching ability and champion new technologies. You learn innovations and drive their adoption across the team.", emoji: "📢" },
            
            // Primary BIM-led combinations
            'Primary BIM→Foundations': { t: "The Standards Modeler", d: "You lead with Revit mastery and ensure every element meets specs. Your models are fast AND code-compliant.", emoji: "✅" },
            'Primary BIM→Management': { t: "The Production Lead", d: "You lead with modeling speed and understand scheduling impacts. You're the go-to for deadline crunches requiring both velocity and planning.", emoji: "⚡" },
            'Primary BIM→Communication': { t: "The Modeling Mentor", d: "You lead with technical execution and excel at explaining your methods. Junior detailers learn fastest when paired with you.", emoji: "🎓" },
            'Primary BIM→Ancillary BIM': { t: "The Tech Heavyweight", d: "You lead with Revit and extend into every specialized tool. From core modeling to Python scripts to fab exports: you master it all.", emoji: "💪" },
            'Primary BIM→Innovation': { t: "The Developer", d: "You lead with Revit expertise and push it beyond its limits. When the software hits a wall, you write the script to break through.", emoji: "👨‍💻" },
            
            // Ancillary BIM-led combinations
            'Ancillary BIM→Foundations': { t: "The Quality Automation Specialist", d: "You lead with specialized tools and use them to enforce standards automatically. Your scripts catch errors others miss.", emoji: "🔍" },
            'Ancillary BIM→Management': { t: "The Data Operations Lead", d: "You lead with specialized data tools and organize information flow at scale. Databases, exports, and tracking systems are your domain.", emoji: "🗄️" },
            'Ancillary BIM→Communication': { t: "The Technical Demonstrator", d: "You lead with tool expertise and excel at showing others how to use them. Your demos and documentation enable team-wide adoption.", emoji: "📺" },
            'Ancillary BIM→Primary BIM': { t: "The Power User", d: "You lead with specialized tools and have strong core Revit skills. You're dangerous in the best way: fast AND automated.", emoji: "🔋" },
            'Ancillary BIM→Innovation': { t: "The R&D Lab", d: "You lead with niche tool mastery and constantly experiment. AI integration, reality capture, advanced scripting: you're the bleeding edge.", emoji: "🧪" },
            
            // Innovation-led combinations
            'Innovation→Foundations': { t: "The Grounded Futurist", d: "You lead with forward thinking but root innovations in practical standards. Your ideas succeed because they solve real compliance problems.", emoji: "🌍" },
            'Innovation→Management': { t: "The Change Agent", d: "You lead with new ideas and organize their implementation. You don't just dream up workflows: you project-manage their rollout.", emoji: "🚀" },
            'Innovation→Communication': { t: "The Innovation Ambassador", d: "You lead with cutting-edge thinking and excel at building buy-in. You turn skeptics into adopters through clear communication.", emoji: "🌟" },
            'Innovation→Primary BIM': { t: "The Workflow Architect", d: "You lead with process innovation and implement it in Revit. Your custom workflows become team standards.", emoji: "🏛️" },
            'Innovation→Ancillary BIM': { t: "The Tool Builder", d: "You lead with innovative thinking and create specialized tools. Your scripts and add-ins solve problems no one else has tackled.", emoji: "🛠️" }
        };

        // TRIPLE ARCHETYPES: When top 3 categories are within 0.5 and all ≥3.0
        const TRIPLE_ARCHETYPES = {
            'Foundations+Management+Communication': { t: "The Complete Project Lead", d: "You combine standards knowledge, organizational skills, and communication ability. You can run any project from kickoff to closeout.", emoji: "👑" },
            'Foundations+Management+Primary BIM': { t: "The Production Backbone", d: "You know the specs, plan the work, and execute in Revit. You're the complete package for high-volume production.", emoji: "🏆" },
            'Foundations+Management+Ancillary BIM': { t: "The Systems Integrator", d: "You combine standards, organization, and specialized tools. Complex data workflows and compliance tracking are your strength.", emoji: "🔗" },
            'Foundations+Management+Innovation': { t: "The Strategic Optimizer", d: "You know the rules, plan the work, and find better ways to do it. Your process improvements are both practical and compliant.", emoji: "📐" },
            'Foundations+Communication+Primary BIM': { t: "The Complete Detailer", d: "You know the specs, communicate clearly, and model expertly. This is the classic well-rounded detailer profile.", emoji: "⭐" },
            'Foundations+Communication+Ancillary BIM': { t: "The Field Data Specialist", d: "You know standards, communicate well, and leverage specialized tools. Perfect for field coordination and layout.", emoji: "📡" },
            'Foundations+Communication+Innovation': { t: "The Standards Evangelist", d: "You deeply understand standards, communicate them clearly, and find innovative ways to enforce them.", emoji: "📣" },
            'Foundations+Primary BIM+Ancillary BIM': { t: "The Technical Purist", d: "You combine standards knowledge with both core and advanced BIM tools. Your technical depth is unmatched.", emoji: "🎖️" },
            'Foundations+Primary BIM+Innovation': { t: "The Innovative Builder", d: "You know what to build, how to build it, and constantly find better methods. Production innovation is your sweet spot.", emoji: "💎" },
            'Foundations+Ancillary BIM+Innovation': { t: "The Automation Architect", d: "You combine standards expertise with specialized tools and innovative thinking. Your automations enforce compliance.", emoji: "🤖" },
            'Management+Communication+Primary BIM': { t: "The Project Coordinator", d: "You plan, communicate, and model. The classic coordination lead who can run meetings AND produce drawings.", emoji: "🎪" },
            'Management+Communication+Ancillary BIM': { t: "The Information Manager", d: "You organize, communicate, and leverage data tools. BIM management and information flow are your domain.", emoji: "📊" },
            'Management+Communication+Innovation': { t: "The Transformation Lead", d: "You plan change, communicate vision, and drive innovation. You lead department-wide improvements.", emoji: "🦋" },
            'Management+Primary BIM+Ancillary BIM': { t: "The Technical Operations Lead", d: "You plan production, model fast, and use every tool available. High-output technical leadership.", emoji: "⚡" },
            'Management+Primary BIM+Innovation': { t: "The Production Innovator", d: "You plan, produce, and optimize. Your workflow innovations come from hands-on production experience.", emoji: "🔥" },
            'Management+Ancillary BIM+Innovation': { t: "The Process Automation Lead", d: "You organize work, leverage tools, and innovate processes. Your automations scale across the department.", emoji: "🌐" },
            'Communication+Primary BIM+Ancillary BIM': { t: "The Technical Communicator", d: "You model expertly, use all the tools, and explain everything clearly. Training and documentation are your strengths.", emoji: "📚" },
            'Communication+Primary BIM+Innovation': { t: "The Teaching Developer", d: "You model, innovate, and teach. Your innovations spread because you can explain and demonstrate them.", emoji: "🎓" },
            'Communication+Ancillary BIM+Innovation': { t: "The Tech Adoption Specialist", d: "You communicate, use specialized tools, and drive innovation. New technology adoption is your specialty.", emoji: "📱" },
            'Primary BIM+Ancillary BIM+Innovation': { t: "The Full-Stack BIM Developer", d: "You master core Revit, specialized tools, AND create new workflows. The complete technical powerhouse.", emoji: "💻" }
        };

        const SPECIALIST_ARCHETYPES = {
            'Foundations': { t: "The Purist", d: "You are the guardian of standards. While others may rush, you ensure the project is code-compliant and constructible. Your value is risk mitigation.", emoji: "📜" },
            'Management': { t: "The Orchestrator", d: "You see the big picture while tracking every detail. You thrive on organization and keeping complex projects on track.", emoji: "🎼" },
            'Communication': { t: "The Diplomat", d: "You are the human interface. You can navigate any meeting, resolve any conflict, and ensure everyone stays aligned.", emoji: "🤝" },
            'Primary BIM': { t: "The Virtuoso", d: "Your modeling speed and accuracy are unmatched. You are a production machine: the person called when deadlines get tight.", emoji: "⚡" },
            'Ancillary BIM': { t: "The Specialist", d: "You master the tools others don't touch. GPS exports, parametric families, automation scripts: you own this domain.", emoji: "🎓" },
            'Innovation': { t: "The Futurist", d: "You live on the bleeding edge. You may struggle with routine tasks, but you will find the automated workflow that saves thousands of hours.", emoji: "🚀" }
        };

        // Expertise level prefixes
        const getExpertisePrefix = (expertise) => {
            if (expertise >= 4.0) return { prefix: "The", level: "Mastery" };
            if (expertise >= 3.0) return { prefix: "Emerging", level: "Advanced" };
            return { prefix: "Developing", level: "Developing" };
        };

        const MENU_OF_SERVICES = {
            field: [
                { name: 'GIS / GPS Points', details: 'Exported Layout Points (Trimble/Robotics) for hangers, sleeves, and equipment.' },
                { name: 'IFC Drawings', details: 'Issued For Construction drawings for field installation (signed off).' },
                { name: 'Toilet Room Fabrication', details: 'Prefabricated assembly drawings for sanitary facilities.' },
                { name: 'Equipment Pad Layouts', details: 'Precise location drawings for mechanical pads and curbs.' },
                { name: 'Air Handler Steel Layouts', details: 'Support steel coordination and layout for AHUs.' },
                { name: 'Riser & Shaft Layouts', details: 'Vertical distribution coordination and wall penetration checks.' },
                { name: 'Shaft Drawings', details: 'High-detail layouts of vertical risers and penetrations.' },
                { name: 'Structural Framing Dwgs', details: 'Coordination of supplemental steel and supports.' },
                { name: 'Rough Opening / Penetration Dwgs', details: 'Wall and floor opening locations, sizes, and sleeve requirements.' },
                { name: 'Access Door Coordination', details: 'Critical verification of maintenance access locations.' }
            ],
            shop: [
                { name: 'Spool Masters (Duct)', details: 'Segmented ductwork drawings for fabrication (Auto-Ballooned).' },
                { name: 'Spool Masters (Pipe/Plumb)', details: 'Fabrication maps for piping and plumbing systems.' },
                { name: 'Single Spool Sheets', details: 'Individual cut sheets for pipe/plumbing fabrication.' },
                { name: 'Hanger Drawings', details: 'Detailed fabrication sheets for support structures (MH/MP/PL).' },
                { name: 'Work Packages', details: 'Includes MAJ and PCF file exports for machine automation.' },
                { name: 'Flashings & Misc. Metal', details: 'Roof and wall penetration flashings and custom fittings.' }
            ],
            coordination: [
                { name: 'Project Setup', details: 'File structure, template application, and initial model federation.' },
                { name: 'Coordination Meetings', details: 'Representation in weekly trade coordination and clash resolution meetings.' },
                { name: 'Model Authoring', details: 'Detailed modeling of Mechanical, Piping, and Plumbing systems.' },
                { name: 'IFA Drawings', details: 'Issued For Approval drawings for EOR review.' },
                { name: 'IFR / As-Built Models', details: 'Issued For Record models and drawings delivered to client through operations.' },
                { name: 'Project Supervision', details: 'BIM management, team oversight, and quality control.' },
                { name: 'Load Maps', details: 'Structural loading diagrams for equipment and distribution systems.' },
                { name: 'Content Management', details: 'Family creation and database maintenance.' }
            ],
            schedules: [
                { name: 'Valve Tag Drawings', details: 'Drawings indicating valve locations and ID tags.' },
                { name: 'Valve Schedules', details: 'Tabulated lists of valves for procurement and O&M.' },
                { name: 'Mechanical Equip Schedules', details: 'Verification of model elements against approved submittals.' },
                { name: 'GRD Schedules', details: 'Grilles, registers, and diffusers - sizes, CFM, and locations for HVAC terminals.' },
                { name: 'Hanger Schedules', details: 'Bill of materials for supports, categorized by type/size.' },
                { name: 'Structural Support Sched', details: 'Material lists for supplemental steel.' },
                { name: 'Sleeve Penetration BOMs', details: 'Material lists for wall and floor sleeves.' },
                { name: 'Fire/Smoke Damper Schedules', details: 'Critical life safety component tracking.' },
                { name: 'Wall Panel Schedules', details: 'Prefabricated wall coordination.' }
            ]
        };

        const SPECIALTY_SERVICES = [
            { name: 'Sequencing / Installation Maps', details: 'Visual guides showing installation order and work sequence by area.', category: 'Field' },
            { name: 'Weld Maps', details: 'Weld location identification for high-pressure and code-required welding.', category: 'Shop' },
            { name: 'Shop Liaison Support', details: 'Direct communication with fabrication shop on questions, clarifications, and changes.', category: 'Shop' },
            { name: 'Trade Coordination Drawings', details: 'Composite overlay drawings showing all trades for field reference.', category: 'Coordination' },
            { name: 'Scan-to-BIM Services', details: 'Point cloud integration and existing conditions modeling from laser scans.', category: 'Coordination' },
            { name: '3D Client Presentations', details: 'Visualization exports, walkthrough videos, and stakeholder presentations.', category: 'Coordination' },
            { name: 'RFI Documentation', details: 'Writing, tracking, and incorporating Request for Information responses.', category: 'Documentation' },
            { name: 'Submittal Support', details: 'Reviewing approved submittals and verifying model alignment.', category: 'Documentation' },
            { name: 'QA/QC Reports', details: 'Quality audits, model validation, and compliance checklists.', category: 'Documentation' },
            { name: 'Drawing Review Markups', details: 'Red-line reviews of contract documents and coordination conflicts.', category: 'Documentation' }
        ];

        // --- ENHANCED ARCHETYPE CALCULATION FUNCTION ---
        const calculateArchetype = (scores, dataPoints) => {
            const categories = ['Foundations', 'Management', 'Communication', 'Primary BIM', 'Ancillary BIM', 'Innovation'];
            
            // Calculate category scores with multiple dimensions
            const categoryAnalysis = categories.map(cat => {
                const skills = dataPoints.filter(d => d.category === cat);
                const totalSkillsInCat = SKILLS_LIST.filter(s => s.category === cat).length;
                const completedCount = skills.length;
                const completionRate = completedCount / totalSkillsInCat;
                
                const avgExpertise = skills.length ? skills.reduce((sum, s) => sum + s.expertise, 0) / skills.length : 0;
                const avgPassion = skills.length ? skills.reduce((sum, s) => sum + s.passion, 0) / skills.length : 0;
                
                // Composite score: 60% expertise, 30% passion, 10% completion
                const compositeScore = (avgExpertise * 0.6) + (avgPassion * 0.3) + (completionRate * 5 * 0.1);
                
                // Alignment score: how well passion matches expertise
                const alignmentScore = skills.length ? 
                    1 - (skills.reduce((sum, s) => sum + Math.abs(s.expertise - s.passion), 0) / skills.length / 4) : 0;
                
                // Burnout risk: high expertise but low passion
                const burnoutRisk = avgExpertise >= 3.5 && avgPassion <= 2.5;
                
                return {
                    category: cat,
                    avgExpertise,
                    avgPassion,
                    compositeScore,
                    alignmentScore,
                    completionRate,
                    skillCount: completedCount,
                    totalSkills: totalSkillsInCat,
                    burnoutRisk
                };
            });

            // Sort by composite score
            const sorted = [...categoryAnalysis].sort((a, b) => b.compositeScore - a.compositeScore);
            const primary = sorted[0];
            const secondary = sorted[1];
            const tertiary = sorted[2];
            const lowest = sorted[sorted.length - 1];

            // Calculate overall metrics
            const overallExpertise = categoryAnalysis.reduce((s, c) => s + c.avgExpertise, 0) / categories.length;
            const overallPassion = categoryAnalysis.reduce((s, c) => s + c.avgPassion, 0) / categories.length;
            const spread = primary.compositeScore - lowest.compositeScore;
            const dominance = primary.compositeScore - secondary.compositeScore;
            const topTwoGap = secondary.compositeScore - tertiary.compositeScore;
            
            // Check for triple archetype condition: top 3 within 0.5 of each other AND all ≥3.0
            const topThreeSpread = primary.compositeScore - tertiary.compositeScore;
            const isTriple = topThreeSpread <= 0.5 && 
                             primary.avgExpertise >= 3.0 && 
                             secondary.avgExpertise >= 3.0 && 
                             tertiary.avgExpertise >= 3.0;
            
            // Foundation health check (more stringent)
            const foundationScore = categoryAnalysis.find(c => c.category === 'Foundations')?.avgExpertise || 0;
            const foundationPassion = categoryAnalysis.find(c => c.category === 'Foundations')?.avgPassion || 0;
            const hasWeakFoundation = foundationScore < 2.5 && overallExpertise >= 2.5;
            const hasFoundationGap = foundationScore < 3 && primary.avgExpertise > 3.5 && primary.category !== 'Foundations';

            // Alignment analysis
            const overallAlignment = categoryAnalysis.reduce((s, c) => s + c.alignmentScore, 0) / categories.length;
            const hasAlignmentIssue = overallAlignment < 0.6;
            
            // Passion vs Expertise comparison
            const passionSorted = [...categoryAnalysis].sort((a, b) => b.avgPassion - a.avgPassion);
            const passionLeader = passionSorted[0];
            const expertiseSorted = [...categoryAnalysis].sort((a, b) => b.avgExpertise - a.avgExpertise);
            const expertiseLeader = expertiseSorted[0];
            const passionExpertiseMismatch = passionLeader.category !== expertiseLeader.category && 
                                               Math.abs(passionLeader.avgPassion - expertiseLeader.avgPassion) > 0.5;
            
            // Categories with burnout risk
            const burnoutCategories = categoryAnalysis.filter(c => c.burnoutRisk);

            // Determine archetype
            let archetype = { title: "The Initiate", description: "", emoji: "🌱", confidence: 0, maturity: "Early Career" };

            if (overallExpertise < 2.0) {
                // Very early in journey
                archetype = {
                    title: "The Initiate",
                    description: "Your journey is just beginning. Focus relentlessly on Foundations (Level 1) and building basic competencies. Every expert started here.",
                    emoji: "🌱",
                    confidence: 85,
                    maturity: "Early Career"
                };
            } else if (overallExpertise < 2.5 && primary.avgExpertise < 3.0) {
                // Still building fundamentals
                archetype = {
                    title: "The Apprentice",
                    description: "You're developing a solid base. Your strongest area is " + primary.category + ", but focus on rounding out your foundation skills before specializing.",
                    emoji: "📚",
                    confidence: 75,
                    maturity: "Developing"
                };
            } else if (spread < 0.6 && overallExpertise >= 3.5) {
                // True Polymath - very balanced and high
                const expertiseLevel = getExpertisePrefix(overallExpertise);
                archetype = {
                    title: expertiseLevel.prefix === "The" ? "The Polymath" : `${expertiseLevel.prefix} Polymath`,
                    description: "You are the ultimate utility player with no major weaknesses. You can slot into any role (modeling, coordination, or management) with equal effectiveness. Teams fight over you.",
                    emoji: "🎭",
                    confidence: Math.min(95, 70 + (overallExpertise * 5)),
                    maturity: expertiseLevel.level
                };
            } else if (spread < 0.8 && overallExpertise >= 3.0) {
                // Well-rounded but not quite polymath
                archetype = {
                    title: "The Generalist",
                    description: "You have strong, balanced skills across multiple domains. You're valuable for your versatility. Consider deepening one area to transition to specialist or true polymath.",
                    emoji: "🔷",
                    confidence: 70,
                    maturity: "Advanced"
                };
            } else if (isTriple) {
                // Triple archetype - top 3 categories are tightly clustered and strong
                const tripleKey = [primary.category, secondary.category, tertiary.category].sort().join('+');
                const tripleArchetype = TRIPLE_ARCHETYPES[tripleKey];
                const avgTopThree = (primary.avgExpertise + secondary.avgExpertise + tertiary.avgExpertise) / 3;
                const expertiseLevel = getExpertisePrefix(avgTopThree);
                
                if (tripleArchetype) {
                    archetype = {
                        title: expertiseLevel.prefix === "The" ? tripleArchetype.t : tripleArchetype.t.replace("The ", `${expertiseLevel.prefix} `),
                        description: tripleArchetype.d,
                        emoji: tripleArchetype.emoji,
                        confidence: Math.min(90, 65 + (avgTopThree * 5)),
                        maturity: expertiseLevel.level,
                        tripleStrength: [primary.category, secondary.category, tertiary.category]
                    };
                } else {
                    archetype = {
                        title: `${expertiseLevel.prefix} Triple Threat`,
                        description: `You have strong, balanced skills across ${primary.category}, ${secondary.category}, and ${tertiary.category}. This versatility makes you valuable in complex roles.`,
                        emoji: "🔺",
                        confidence: 70,
                        maturity: expertiseLevel.level,
                        tripleStrength: [primary.category, secondary.category, tertiary.category]
                    };
                }
            } else if (dominance > 1.2) {
                // Clear specialist
                const spec = SPECIALIST_ARCHETYPES[primary.category];
                const expertiseLevel = getExpertisePrefix(primary.avgExpertise);
                archetype = {
                    title: expertiseLevel.prefix === "The" ? spec.t : spec.t.replace("The ", `${expertiseLevel.prefix} `),
                    description: spec.d,
                    emoji: spec.emoji,
                    confidence: Math.min(95, 60 + (dominance * 20)),
                    maturity: expertiseLevel.level,
                    specialization: primary.category
                };
            } else if (dominance > 0.5 && topTwoGap > 0.5) {
                // Clear top two = ordered combination archetype
                const orderedKey = `${primary.category}→${secondary.category}`;
                const combo = ORDERED_ARCHETYPE_COMBOS[orderedKey];
                const avgTopTwo = (primary.avgExpertise + secondary.avgExpertise) / 2;
                const expertiseLevel = getExpertisePrefix(avgTopTwo);
                
                if (combo) {
                    archetype = {
                        title: expertiseLevel.prefix === "The" ? combo.t : combo.t.replace("The ", `${expertiseLevel.prefix} `),
                        description: combo.d,
                        emoji: combo.emoji,
                        confidence: Math.min(90, 55 + (dominance * 15) + (topTwoGap * 10)),
                        maturity: expertiseLevel.level,
                        primary: primary.category,
                        secondary: secondary.category
                    };
                } else {
                    archetype = {
                        title: `${expertiseLevel.prefix} ${primary.category} Lead`,
                        description: `You lead with ${primary.category} expertise, supported by strong skills in ${secondary.category}. This combination gives you a unique perspective.`,
                        emoji: "📌",
                        confidence: 60,
                        maturity: expertiseLevel.level,
                        primary: primary.category,
                        secondary: secondary.category
                    };
                }
            } else {
                // Mixed profile - use passion to differentiate
                if (passionExpertiseMismatch) {
                    archetype = {
                        title: "The Transitioning Professional",
                        description: `Your expertise peaks in ${expertiseLeader.category}, but your passion points toward ${passionLeader.category}. This tension suggests you may be ready to pivot or expand your focus.`,
                        emoji: "🔀",
                        confidence: 65,
                        maturity: "Transitional",
                        growthDirection: passionLeader.category,
                        currentStrength: expertiseLeader.category
                    };
                } else {
                    const orderedKey = `${primary.category}→${secondary.category}`;
                    const combo = ORDERED_ARCHETYPE_COMBOS[orderedKey];
                    const expertiseLevel = getExpertisePrefix(primary.avgExpertise);
                    archetype = {
                        title: combo ? (expertiseLevel.prefix === "The" ? combo.t : combo.t.replace("The ", `${expertiseLevel.prefix} `)) : `${expertiseLevel.prefix} Specialist`,
                        description: combo ? combo.d : `You're developing strength in ${primary.category} with emerging skills in ${secondary.category}.`,
                        emoji: combo ? combo.emoji : "🌟",
                        confidence: 55,
                        maturity: expertiseLevel.level,
                        primary: primary.category,
                        secondary: secondary.category
                    };
                }
            }

            // Determine secondary archetype (runner-up) using ordered system
            if (archetype.title !== "The Polymath" && archetype.title !== "The Initiate" && !archetype.tripleStrength && secondary.compositeScore > 2.5) {
                const secondOrderedKey = `${secondary.category}→${tertiary.category}`;
                const secondCombo = ORDERED_ARCHETYPE_COMBOS[secondOrderedKey];
                archetype.secondaryArchetype = secondCombo ? secondCombo.t : SPECIALIST_ARCHETYPES[secondary.category]?.t || null;
            }

            // Add warnings and insights
            archetype.warnings = [];
            archetype.insights = [];

            // Foundation gate warning (strengthened)
            if (hasWeakFoundation && archetype.title !== "The Initiate" && archetype.title !== "The Apprentice") {
                archetype.warnings.push({
                    type: 'foundation_gate',
                    message: "🚨 Foundation Alert: Your Foundations score (Level 1) is below 2.5. Your archetype assumes foundational knowledge of the piping material matrix, SMACNA, and specs. Shore up Level 1 skills to fully embody your archetype."
                });
            }

            if (hasFoundationGap) {
                archetype.warnings.push({
                    type: 'foundation_gap',
                    message: "⚠️ Foundation Gap: Your advanced skills outpace your fundamentals. This can cause issues when specs or standards change. Prioritize Level 1 skills."
                });
            }

            if (hasAlignmentIssue) {
                archetype.warnings.push({
                    type: 'alignment',
                    message: "⚠️ Passion-Expertise Misalignment: There's significant disconnect between what you're good at and what you enjoy. This may indicate burnout risk or career pivot opportunity."
                });
            }

            // Per-category burnout detection
            burnoutCategories.forEach(cat => {
                archetype.warnings.push({
                    type: 'burnout',
                    category: cat.category,
                    message: `🔥 Burnout Risk in ${cat.category}: High expertise (${cat.avgExpertise.toFixed(1)}) but low passion (${cat.avgPassion.toFixed(1)}). Consider delegating, pivoting, or finding new challenges in this area.`
                });
            });

            // ALWAYS add passion-based growth insight (not just when different from primary)
            archetype.insights.push({
                type: 'passion_direction',
                message: `🎯 Passion Direction: Your highest passion is in ${passionLeader.category} (${passionLeader.avgPassion.toFixed(1)}/5). ${passionLeader.category === primary.category ? "Great alignment: your passion matches your strength!" : "Consider investing here: passion accelerates skill acquisition."}`
            });

            // Add growth trajectory insight when passion differs from expertise
            if (passionLeader.category !== expertiseLeader.category) {
                archetype.insights.push({
                    type: 'growth_trajectory',
                    message: `📈 Growth Trajectory: Your expertise leads in ${expertiseLeader.category}, but passion points toward ${passionLeader.category}. This tension can fuel growth or signal a pivot.`
                });
            }

            // Add strength insight for teaching-level expertise
            if (primary.avgExpertise >= 4) {
                archetype.insights.push({
                    type: 'strength',
                    message: `💪 Core Strength: Your ${primary.category} expertise (${primary.avgExpertise.toFixed(1)}/5) is at teaching level. Consider mentoring others in this domain.`
                });
            }

            // Add insight for strong secondary
            if (secondary.avgExpertise >= 3.5 && !archetype.tripleStrength) {
                archetype.insights.push({
                    type: 'secondary_strength',
                    message: `🥈 Strong Secondary: Your ${secondary.category} skills (${secondary.avgExpertise.toFixed(1)}/5) are also advanced. This versatility adds significant value.`
                });
            }

            return {
                archetype,
                categoryAnalysis: sorted,
                metrics: {
                    overallExpertise,
                    overallPassion,
                    overallAlignment,
                    spread,
                    dominance,
                    foundationScore,
                    completionRate: dataPoints.length / SKILLS_LIST.length,
                    topThreeSpread,
                    isTriple
                }
            };
        };

        // --- COMPONENTS ---
        // --- SOFT PATH TO JGRIFFITH TECH (no-print) ---
        const NextStepsCard = () => (
            <div className="mt-10 bg-slate-900 text-white rounded-2xl p-8 no-print">
                <h3 className="text-2xl font-bold mb-2">Where to go from here</h3>
                <p className="text-slate-300 mb-6">The Compass is free. If you want to keep going, these are built by the same detailer who built this.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <a href="/detailers-path" className="block bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-5 transition-colors">
                        <div className="text-blue-400 font-bold mb-1">The Detailer's Path</div>
                        <div className="text-sm text-slate-300">A 90-day playbook for moving from the trade into MEP detailing and VDC.</div>
                    </a>
                    <a href="/#apps" className="block bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-5 transition-colors">
                        <div className="text-blue-400 font-bold mb-1">Tools for the Primary BIM level</div>
                        <div className="text-sm text-slate-300">Revit, Navisworks and Forma tools that take the grind out of coordination.</div>
                    </a>
                    <a href="mailto:jeremiah@jgriffithtech.com?subject=Detailer%27s%20Compass" className="block bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-5 transition-colors">
                        <div className="text-blue-400 font-bold mb-1">Using it with a team?</div>
                        <div className="text-sm text-slate-300">I help detailing teams turn results like these into onboarding and growth plans. Send me a note.</div>
                    </a>
                </div>
            </div>
        );

        
        const IntroSection = ({ onStart, onLoad, hasSaved, onResume }) => (
            <div className="flex flex-col items-center justify-center min-h-[85vh] bg-slate-900 text-white p-8 rounded-2xl shadow-2xl relative overflow-hidden no-print">
                <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
                    <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute left-0 bottom-0 w-96 h-96 bg-slate-500 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
                </div>
                <img src="/logo-nav.png" alt="JGriffith Tech" className="h-14 mb-5 z-10" />
                <div className="text-xs font-semibold tracking-widest uppercase text-blue-400 border border-blue-500/40 rounded-full px-4 py-1 mb-8 z-10">Free from JGriffith Tech</div>
                <div className="w-24 h-24 bg-blue-500 rounded-2xl flex items-center justify-center mb-8 shadow-lg z-10">
                    <Icons.Compass size={52} className="text-slate-900" />
                </div>
                <h1 className="text-5xl md:text-6xl font-extrabold mb-4 text-center tracking-tight z-10">
                    The Detailer's <span className="text-blue-500">Compass</span>
                </h1>
                <p className="text-xl text-slate-300 max-w-2xl text-center mb-10 z-10 font-light">
                    A holistic cultivation tool for MEP Detailers & BIM Support. Align your <span className="font-semibold text-blue-400">Passion & Purpose</span>, verify your skills, and define your growth path.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 z-10">
                    <button onClick={onStart} className="bg-blue-500 hover:bg-blue-400 text-slate-900 font-bold py-4 px-10 rounded-full transition-all transform hover:scale-105 shadow-xl flex items-center justify-center gap-3 group">
                        <Icons.Activity size={24} className="group-hover:rotate-12 transition-transform" />
                        Start Assessment
                    </button>
                    {hasSaved && (
                        <button onClick={onResume} className="border border-blue-500/60 hover:bg-white/5 text-white font-semibold py-4 px-8 rounded-full transition-all flex items-center justify-center gap-3">
                            <Icons.ArrowRight size={20} /> Resume where I left off
                        </button>
                    )}
                    <button onClick={onLoad} className="border border-slate-600 hover:bg-white/5 text-slate-200 font-semibold py-4 px-8 rounded-full transition-all flex items-center justify-center gap-3">
                        <Icons.Upload size={20} /> Load saved profile (.json)
                    </button>
                </div>
                <p className="text-sm text-slate-400 mt-10 z-10 text-center max-w-xl">Free, no sign-up. Your answers stay in this browser and are never sent anywhere. Save your profile as a file to pick up later on another device.</p>
            </div>
        );

        const AssessmentForeword = ({ onContinue }) => (
            <div className="bg-white rounded-xl shadow-2xl p-8 max-w-3xl mx-auto animate-fadeIn border-t-8 border-blue-500">
                <h2 className="text-3xl font-bold text-slate-800 mb-6 flex items-center gap-3"><Icons.HelpCircle className="text-blue-500" size={32} /> Assessment Guide</h2>
                <div className="space-y-6 text-slate-600 leading-relaxed">
                    <p className="text-lg">This is a <strong>Cultivation Tool</strong> designed to identify where you shine and where you need support. It is not a test; it is a map.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
                            <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><Icons.Award size={20} /> Expertise Rating</h3>
                            <ul className="space-y-2 text-sm">
                                <li><strong>1 - Novice:</strong> I need full supervision.</li>
                                <li><strong>2 - Beginner:</strong> I can do basics with guidance.</li>
                                <li><strong>3 - Competent:</strong> I can do this independently.</li>
                                <li><strong>4 - Proficient:</strong> I can handle edge cases.</li>
                                <li><strong>5 - Expert:</strong> I can teach this to others.</li>
                            </ul>
                        </div>
                        <div className="bg-rose-50 p-6 rounded-lg border border-rose-100">
                            <h3 className="font-bold text-rose-800 mb-4 flex items-center gap-2"><Icons.Activity size={20} /> Passion Rating</h3>
                            <ul className="space-y-2 text-sm">
                                <li><strong>1 - Drain:</strong> I dread this task.</li>
                                <li><strong>2 - Tolerate:</strong> I'd avoid if I could.</li>
                                <li><strong>3 - Neutral:</strong> It's part of the job.</li>
                                <li><strong>4 - Enjoy:</strong> I actively seek this out.</li>
                                <li><strong>5 - Fuel:</strong> This energizes me.</li>
                            </ul>
                        </div>
                    </div>
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                        <p className="text-amber-800 text-sm"><strong>Pro Tip:</strong> Be honest about passion - it's not a weakness to dislike something. The mismatch between expertise and passion reveals growth opportunities and burnout risks.</p>
                    </div>
                </div>
                <div className="mt-8 flex justify-end">
                    <button onClick={onContinue} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-10 rounded-full shadow-lg transition-colors flex items-center gap-2">I'm Ready <Icons.ChevronRight size={20} /></button>
                </div>
            </div>
        );

        const AssessmentSection = ({ scores, setScores, onComplete }) => {
            const [showForeword, setShowForeword] = useState(true);
            const categories = Array.from(new Set(SKILLS_LIST.map(s => s.category)));
            const [activeCategory, setActiveCategory] = useState(categories[0]);
            const currentIndex = categories.indexOf(activeCategory);
            const isLastCategory = currentIndex === categories.length - 1;

            const handleNext = () => {
                if (isLastCategory) { onComplete(); } 
                else { setActiveCategory(categories[currentIndex + 1]); window.scrollTo({ top: 0, behavior: 'smooth' }); }
            };

            const handleScoreChange = (id, field, value) => {
                setScores(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
            };

            const getProgress = () => (Object.keys(scores).length / SKILLS_LIST.length) * 100;
            const getCategoryProgress = () => {
                const catSkills = SKILLS_LIST.filter(s => s.category === activeCategory);
                const answered = catSkills.filter(s => scores[s.id]?.expertise && scores[s.id]?.passion).length;
                return (answered / catSkills.length) * 100;
            };

            if (showForeword) return <AssessmentForeword onContinue={() => setShowForeword(false)} />;

            return (
                <div className="bg-white rounded-xl shadow-lg p-6 animate-fadeIn max-w-5xl mx-auto">
                    <div className="mb-6 flex justify-between items-center border-b pb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Skill Assessment: {activeCategory}</h2>
                            <p className="text-slate-500 text-sm">Module {currentIndex + 1} of {categories.length}</p>
                        </div>
                        <div className="text-right hidden md:block">
                            <div className="text-sm font-semibold text-blue-600">{Math.round(getProgress())}% Overall</div>
                            <div className="w-32 bg-slate-200 h-2 rounded-full mt-1"><div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${getProgress()}%` }} /></div>
                            <div className="text-xs text-slate-400 mt-1">{Math.round(getCategoryProgress())}% this section</div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {SKILLS_LIST.filter(s => s.category === activeCategory).map((skill) => (
                            <div key={skill.id} className={`p-5 rounded-xl border-2 transition-all ${scores[skill.id]?.expertise && scores[skill.id]?.passion ? 'border-green-200 bg-green-50/30' : 'border-slate-200 bg-slate-50/50'}`}>
                                <div className="mb-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <h3 className="font-bold text-lg text-slate-800">{skill.name}</h3>
                                        {scores[skill.id]?.expertise && scores[skill.id]?.passion && <Icons.CheckCircle size={18} className="text-green-500" />}
                                    </div>
                                    <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded-r text-sm text-slate-700 flex gap-3">
                                        <Icons.HelpCircle size={18} className="text-blue-500 shrink-0 mt-0.5" />
                                        <div><span className="font-bold text-blue-800 block text-xs uppercase tracking-wider mb-1">Reality Check</span>{skill.verificationPrompt}</div>
                                    </div>
                                </div>
                                <div className="flex flex-col md:flex-row gap-8 items-center border-t border-slate-100 pt-4">
                                    <div className="flex-1 w-full">
                                        <div className="flex justify-between items-center mb-2"><span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Expertise</span><span className="text-xs text-slate-400">1 (Novice) - 5 (Expert)</span></div>
                                        <div className="flex justify-between gap-1">{[1, 2, 3, 4, 5].map(val => (
                                            <button key={val} onClick={() => handleScoreChange(skill.id, 'expertise', val)} className={`h-10 w-full rounded-md font-bold transition-all ${ (scores[skill.id]?.expertise || 0) === val ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-blue-50 hover:text-blue-500' }`}>{val}</button>
                                        ))}</div>
                                    </div>
                                    <div className="flex-1 w-full">
                                        <div className="flex justify-between items-center mb-2"><span className="text-xs font-bold text-rose-500 uppercase tracking-wider">Passion</span><span className="text-xs text-slate-400">1 (Dread) - 5 (Love)</span></div>
                                        <div className="flex justify-between gap-1">{[1, 2, 3, 4, 5].map(val => (
                                            <button key={val} onClick={() => handleScoreChange(skill.id, 'passion', val)} className={`h-10 w-full rounded-md font-bold transition-all ${ (scores[skill.id]?.passion || 0) === val ? 'bg-rose-500 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-rose-50 hover:text-rose-500' }`}>{val}</button>
                                        ))}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 flex justify-between items-center">
                        {currentIndex > 0 && (
                            <button onClick={() => setActiveCategory(categories[currentIndex - 1])} className="text-slate-600 hover:text-slate-800 font-medium flex items-center gap-2">
                                ← Previous
                            </button>
                        )}
                        <div className="flex-1" />
                        <button onClick={handleNext} className={`${isLastCategory ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'} text-white font-bold py-3 px-8 rounded-lg shadow-lg flex items-center gap-2 transition-colors`}>
                            {isLastCategory ? <>Generate Analysis <Icons.TrendingUp size={20} /></> : <>Next Category <Icons.ArrowRight size={20} /></>}
                        </button>
                    </div>
                </div>
            );
        };

        const ReportSection = ({ scores }) => {
            const dataPoints = Object.entries(scores).map(([id, score]) => {
                const skill = SKILLS_LIST.find(s => s.id === id);
                return { ...skill, ...score };
            });

            // Use enhanced archetype calculation
            const { archetype, categoryAnalysis, metrics } = calculateArchetype(scores, dataPoints);

            const stars = dataPoints.filter(p => p.expertise >= 4 && p.passion >= 4);
            const cultivation = dataPoints.filter(p => p.expertise < 3.5 && p.passion >= 3.5);
            const risks = dataPoints.filter(p => p.expertise >= 3.5 && p.passion < 3);

            // Get Granular Advice
            const getAdviceList = (level, avgScore) => {
                const db = ADVICE_DB[level] || ADVICE_DB[1]; 
                const tiers = Object.keys(db).map(parseFloat).sort((a, b) => b - a);
                const tier = tiers.find(t => avgScore >= t) || tiers[tiers.length - 1];
                return db[tier] || [];
            };

            // SWOT
            const getExpertiseSWOT = (skills) => ({
                strengths: skills.filter(s => s.expertise >= 4),
                weaknesses: skills.filter(s => s.expertise <= 2),
                opportunities: skills.filter(s => s.expertise === 3 && s.passion >= 3),
                threats: skills.filter(s => s.expertise <= 2 && s.passion <= 2)
            });
            const getPassionSWOT = (skills) => ({
                strengths: skills.filter(s => s.passion >= 4),
                weaknesses: skills.filter(s => s.passion <= 2),
                opportunities: skills.filter(s => s.passion === 3 && s.expertise >= 3),
                threats: skills.filter(s => s.passion <= 2 && s.expertise >= 4)
            });
            const expSWOT = getExpertiseSWOT(dataPoints);
            const pasSWOT = getPassionSWOT(dataPoints);

            const analysisByLevel = HIERARCHY_LEVELS.map(level => {
                const skills = dataPoints.filter(d => d.hierarchyLevel === level.level);
                const avgExpertise = skills.length ? skills.reduce((sum, s) => sum + s.expertise, 0) / skills.length : 0;
                const avgPassion = skills.length ? skills.reduce((sum, s) => sum + s.passion, 0) / skills.length : 0;
                const adviceList = getAdviceList(level.level, avgExpertise);
                return { ...level, skills, avgExpertise, avgPassion, adviceList };
            }).sort((a, b) => b.level - a.level);

            return (
                <div className="bg-white rounded-xl shadow-lg p-8 animate-fadeIn print-container max-w-6xl mx-auto">
                    <div className="flex justify-between items-center mb-8 border-b pb-4">
                        <div>
                            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Detailer Development Report</h1>
                            <p className="text-slate-500">Private to you • Generated on {new Date().toLocaleDateString()}</p>
                        </div>
                        <button onClick={() => window.print()} className="bg-slate-800 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 no-print hover:bg-slate-700"><Icons.Printer size={20} /> Print Report</button>
                    </div>

                    {/* Enhanced Archetype Section */}
                    <div className="mb-8">
                        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8 rounded-xl shadow-xl">
                            <div className="flex items-start gap-6">
                                <div className="text-6xl">{archetype.emoji}</div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-4 mb-2">
                                        <h2 className="text-3xl font-bold">{archetype.title}</h2>
                                        <div className="flex items-center gap-2">
                                            <span className={`text-xs px-3 py-1 rounded-full ${archetype.confidence >= 80 ? 'bg-green-500' : archetype.confidence >= 60 ? 'bg-yellow-500' : 'bg-orange-500'}`}>
                                                {archetype.confidence}% Confidence
                                            </span>
                                            {archetype.maturity && (
                                                <span className="text-xs px-3 py-1 rounded-full bg-blue-500">
                                                    {archetype.maturity}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <p className="text-slate-300 leading-relaxed mb-4">{archetype.description}</p>
                                    
                                    {archetype.secondaryArchetype && (
                                        <div className="text-sm text-slate-400 mb-4">
                                            <span className="text-slate-500">Runner-up archetype:</span> {archetype.secondaryArchetype}
                                        </div>
                                    )}

                                    {/* Warnings */}
                                    {archetype.warnings && archetype.warnings.length > 0 && (
                                        <div className="space-y-2 mb-4">
                                            {archetype.warnings.map((w, i) => (
                                                <div key={i} className="bg-red-900/30 border border-red-500/30 rounded-lg p-3 text-sm text-red-200">
                                                    {w.message}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Insights */}
                                    {archetype.insights && archetype.insights.length > 0 && (
                                        <div className="space-y-2">
                                            {archetype.insights.map((ins, i) => (
                                                <div key={i} className="bg-blue-900/30 border border-blue-500/30 rounded-lg p-3 text-sm text-blue-200">
                                                    {ins.message}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Metrics Bar */}
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6 pt-6 border-t border-slate-700">
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-blue-400">{metrics.overallExpertise.toFixed(1)}</div>
                                    <div className="text-xs text-slate-400">Avg Expertise</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-rose-400">{metrics.overallPassion.toFixed(1)}</div>
                                    <div className="text-xs text-slate-400">Avg Passion</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-green-400">{(metrics.overallAlignment * 100).toFixed(0)}%</div>
                                    <div className="text-xs text-slate-400">Alignment</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-purple-400">{metrics.foundationScore.toFixed(1)}</div>
                                    <div className="text-xs text-slate-400">Foundation</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-yellow-400">{(metrics.completionRate * 100).toFixed(0)}%</div>
                                    <div className="text-xs text-slate-400">Complete</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Category Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <div className="bg-green-50 p-6 rounded-lg border-t-4 border-green-500 shadow-sm">
                            <div className="flex items-center gap-2 font-bold text-green-800 mb-2"><Icons.Award size={18} /> Top Strengths</div>
                            <ul className="text-sm space-y-1 text-slate-700">{stars.slice(0, 4).map((s, i) => <li key={i}>• {s.name}</li>)}</ul>
                            {stars.length === 0 && <p className="text-sm text-slate-400 italic">Complete more skills to identify strengths</p>}
                        </div>
                        <div className="bg-blue-50 p-6 rounded-lg border-t-4 border-blue-500 shadow-sm">
                            <div className="flex items-center gap-2 font-bold text-blue-800 mb-2"><Icons.TrendingUp size={18} /> High-Passion Growth</div>
                            <ul className="text-sm space-y-1 text-slate-700">{cultivation.slice(0, 4).map((s, i) => <li key={i}>• {s.name}</li>)}</ul>
                            {cultivation.length === 0 && <p className="text-sm text-slate-400 italic">Areas where passion exceeds current skill</p>}
                        </div>
                        <div className="bg-orange-50 p-6 rounded-lg border-t-4 border-orange-500 shadow-sm">
                            <div className="flex items-center gap-2 font-bold text-orange-800 mb-2"><Icons.AlertTriangle size={18} /> Burnout Risks</div>
                            <ul className="text-sm space-y-1 text-slate-700">{risks.slice(0, 4).map((s, i) => <li key={i}>• {s.name}</li>)}</ul>
                            {risks.length === 0 && <p className="text-sm text-slate-400 italic">No high-skill / low-passion areas detected</p>}
                        </div>
                    </div>

                    {/* Category Radar */}
                    <div className="mb-8 bg-slate-50 p-6 rounded-xl border border-slate-200">
                        <h2 className="text-xl font-bold text-slate-800 mb-4">Category Performance</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {categoryAnalysis.map((cat, i) => (
                                <div key={cat.category} className={`p-4 rounded-lg border-2 ${i === 0 ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white'}`}>
                                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">{i === 0 ? '👑 Top' : `#${i + 1}`}</div>
                                    <div className="font-bold text-slate-800 text-sm mb-2">{cat.category}</div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-blue-600">E: {cat.avgExpertise.toFixed(1)}</span>
                                        <span className="text-rose-500">P: {cat.avgPassion.toFixed(1)}</span>
                                    </div>
                                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2">
                                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(cat.compositeScore / 5) * 100}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* SWOT Analysis Section */}
                    <div className="mb-12 break-inside-avoid">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b-2 border-slate-800 pb-2">SWOT Analysis</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                                <h3 className="text-xl font-bold text-blue-700 mb-4 flex items-center gap-2"><Icons.Target size={20} /> Expertise Profile</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white p-3 rounded border-l-4 border-green-500 shadow-sm"><h4 className="font-bold text-xs text-slate-500 uppercase mb-1">Strengths</h4><ul className="text-xs space-y-1">{expSWOT.strengths.slice(0,3).map((s, i)=><li key={i}>• {s.name}</li>)}{expSWOT.strengths.length === 0 && <li className="text-slate-400 italic">None yet</li>}</ul></div>
                                    <div className="bg-white p-3 rounded border-l-4 border-red-500 shadow-sm"><h4 className="font-bold text-xs text-slate-500 uppercase mb-1">Weaknesses</h4><ul className="text-xs space-y-1">{expSWOT.weaknesses.slice(0,3).map((s, i)=><li key={i}>• {s.name}</li>)}{expSWOT.weaknesses.length === 0 && <li className="text-slate-400 italic">None</li>}</ul></div>
                                    <div className="bg-white p-3 rounded border-l-4 border-blue-500 shadow-sm"><h4 className="font-bold text-xs text-slate-500 uppercase mb-1">Opportunities</h4><ul className="text-xs space-y-1">{expSWOT.opportunities.slice(0,3).map((s, i)=><li key={i}>• {s.name}</li>)}{expSWOT.opportunities.length === 0 && <li className="text-slate-400 italic">None</li>}</ul></div>
                                    <div className="bg-white p-3 rounded border-l-4 border-orange-500 shadow-sm"><h4 className="font-bold text-xs text-slate-500 uppercase mb-1">Threats</h4><ul className="text-xs space-y-1">{expSWOT.threats.slice(0,3).map((s, i)=><li key={i}>• {s.name}</li>)}{expSWOT.threats.length === 0 && <li className="text-slate-400 italic">None</li>}</ul></div>
                                </div>
                            </div>
                            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                                <h3 className="text-xl font-bold text-rose-600 mb-4 flex items-center gap-2"><Icons.Activity size={20} /> Passion Profile</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white p-3 rounded border-l-4 border-green-500 shadow-sm"><h4 className="font-bold text-xs text-slate-500 uppercase mb-1">Strengths</h4><ul className="text-xs space-y-1">{pasSWOT.strengths.slice(0,3).map((s, i)=><li key={i}>• {s.name}</li>)}{pasSWOT.strengths.length === 0 && <li className="text-slate-400 italic">None yet</li>}</ul></div>
                                    <div className="bg-white p-3 rounded border-l-4 border-red-500 shadow-sm"><h4 className="font-bold text-xs text-slate-500 uppercase mb-1">Weaknesses</h4><ul className="text-xs space-y-1">{pasSWOT.weaknesses.slice(0,3).map((s, i)=><li key={i}>• {s.name}</li>)}{pasSWOT.weaknesses.length === 0 && <li className="text-slate-400 italic">None</li>}</ul></div>
                                    <div className="bg-white p-3 rounded border-l-4 border-blue-500 shadow-sm"><h4 className="font-bold text-xs text-slate-500 uppercase mb-1">Opportunities</h4><ul className="text-xs space-y-1">{pasSWOT.opportunities.slice(0,3).map((s, i)=><li key={i}>• {s.name}</li>)}{pasSWOT.opportunities.length === 0 && <li className="text-slate-400 italic">None</li>}</ul></div>
                                    <div className="bg-white p-3 rounded border-l-4 border-orange-500 shadow-sm"><h4 className="font-bold text-xs text-slate-500 uppercase mb-1">Threats</h4><ul className="text-xs space-y-1">{pasSWOT.threats.slice(0,3).map((s, i)=><li key={i}>• {s.name}</li>)}{pasSWOT.threats.length === 0 && <li className="text-slate-400 italic">None</li>}</ul></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b-2 border-slate-800 pb-2">Strategic Action Plan</h2>
                        {analysisByLevel.map((level) => (
                            <div key={level.level} className="break-inside-avoid bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className={`text-xs font-bold text-white px-3 py-1 rounded ${level.color}`}>Level {level.level}</span>
                                    <h3 className={`text-xl font-bold ${level.textColor}`}>{level.title}</h3>
                                    <span className="text-sm text-slate-400 italic hidden sm:inline">- {level.subtitle}</span>
                                    <div className="ml-auto flex gap-4 text-sm font-bold">
                                        <span className="text-slate-600">Exp: {level.avgExpertise.toFixed(1)}</span>
                                        <span className="text-slate-400">|</span>
                                        <span className="text-slate-600">Pas: {level.avgPassion.toFixed(1)}</span>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Recommended Actions</h4>
                                        <div className="grid grid-cols-1 gap-2">
                                            {level.adviceList.length > 0 ? level.adviceList.slice(0, 6).map((item, i) => (
                                                <div key={i} className="bg-slate-50 p-3 rounded border border-slate-100 flex gap-3">
                                                    <div className="shrink-0 mt-1">
                                                        {item.type === 'Mentoring' || item.type === 'Teaching' ? <Icons.Users size={16} className="text-purple-500" /> :
                                                         item.type === 'Innovation' || item.type === 'Mastery' ? <Icons.Lightbulb size={16} className="text-yellow-500" /> :
                                                         item.type === 'Learning' || item.type === 'Foundation' ? <Icons.BookOpen size={16} className="text-blue-500" /> :
                                                         item.type === 'Practice' || item.type === 'Skill' ? <Icons.Target size={16} className="text-green-500" /> :
                                                         item.type === 'Leadership' ? <Icons.Award size={16} className="text-indigo-500" /> :
                                                         <Icons.ChevronRight size={16} className="text-slate-400" />}
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-slate-700 text-xs uppercase mr-2">{item.type}:</span>
                                                        <span className="text-sm text-slate-600">{item.text}</span>
                                                    </div>
                                                </div>
                                            )) : <p className="text-sm text-slate-400 italic">Complete assessment to generate advice.</p>}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Skill Breakdown</h4>
                                        {level.skills.length > 0 ? (
                                            <div className="grid grid-cols-1 gap-2">
                                                {level.skills.map(skill => (
                                                    <div key={skill.id} className="flex items-center justify-between text-xs bg-white p-2 rounded border border-slate-100">
                                                        <span className="font-semibold text-slate-700">{skill.name}</span>
                                                        <div className="flex gap-2">
                                                            <span className={`px-2 py-0.5 rounded ${skill.expertise >= 4 ? 'bg-green-100 text-green-700' : skill.expertise <= 2 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'}`}>E: {skill.expertise}</span>
                                                            <span className={`px-2 py-0.5 rounded ${skill.passion >= 4 ? 'bg-blue-100 text-blue-700' : skill.passion <= 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'}`}>P: {skill.passion}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : <p className="text-xs text-slate-400 italic">No skills assessed in this module.</p>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="mt-12 pt-6 border-t border-slate-200 text-sm text-slate-500 break-inside-avoid">
                        <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Icons.Layers size={18} /> Frameworks of Inspiration</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <strong className="block text-slate-700 mb-1">Shuhari (Martial Arts/Agile)</strong>
                                <p className="mb-2 text-xs leading-relaxed">
                                    <strong>Shu (Follow):</strong> Levels 1-2. Focus on strict adherence to standards and rules.<br/>
                                    <strong>Ha (Break):</strong> Levels 3-4. Understanding principles to optimize and adapt rules.<br/>
                                    <strong>Ri (Transcend):</strong> Levels 5-6. Innovation and creation of new workflows.
                                </p>
                                <strong className="block text-slate-700 mb-1">Bloom's Taxonomy</strong>
                                <p className="mb-2 text-xs leading-relaxed">
                                    Moves from <strong>Remembering</strong> (Specs) → <strong>Applying</strong> (Modeling) → <strong>Evaluating</strong> (Coordination) → <strong>Creating</strong> (Innovation).
                                </p>
                            </div>
                            <div>
                                <strong className="block text-slate-700 mb-1">T-Shaped Skills</strong>
                                <p className="mb-2 text-xs leading-relaxed">
                                    Developing deep vertical expertise in your trade (Sheet Metal/Pipe) while building a broad horizontal bar of coordination and soft skills.
                                </p>
                                <strong className="block text-slate-700 mb-1">70-20-10 Model</strong>
                                <p className="text-xs leading-relaxed">
                                    Growth comes from: <strong>70%</strong> Tough Projects (Stretch Assignments), <strong>20%</strong> Mentoring/Feedback, and <strong>10%</strong> Formal Training.
                                </p>
                            </div>
                        </div>
                    </div>
                    <NextStepsCard />
                </div>
            );
        };

        const HierarchySection = ({ scores }) => {
            const [activeLevel, setActiveLevel] = useState(null);
            const visualOrder = [...HIERARCHY_LEVELS].sort((a,b) => b.level - a.level);

            const getLevelStatus = (levelId) => {
                if (!scores || Object.keys(scores).length === 0) return null;
                const levelSkills = SKILLS_LIST.filter(s => s.hierarchyLevel === levelId);
                if (!levelSkills.length) return null;

                const validScores = levelSkills.filter(s => scores[s.id]);
                if (validScores.length === 0) return null;

                const avgExp = validScores.reduce((sum, s) => sum + (scores[s.id].expertise || 0), 0) / validScores.length;
                const avgPas = validScores.reduce((sum, s) => sum + (scores[s.id].passion || 0), 0) / validScores.length;
                
                return { avgExp, avgPas, count: validScores.length, total: levelSkills.length };
            };

            return (
                <div className="rounded-xl shadow-lg p-6 animate-fadeIn max-w-6xl mx-auto" style={{ background: 'linear-gradient(180deg, #f5efe6 0%, #ebe3d6 100%)' }}>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2 flex items-center gap-2"><Icons.Layers className="text-purple-600" /> Detailer's Needs Hierarchy</h2>
                    <p className="text-slate-600 mb-8 max-w-3xl">A detailer can't do the work of a higher level until the levels below it are in place, the same way a building can't hold a roof without a foundation. <span className="font-semibold">Levels 1 to 3 are external needs (Information In):</span> what the project, Ops and your partners must hand you. If they're missing, flag them. <span className="font-semibold">Levels 4 to 6 are internal needs (Information Out):</span> your own skills that turn that information into deliverables. Tap a level to see what it needs{Object.keys(scores || {}).length ? ' and how you scored' : ''}.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                        <div className="flex flex-col items-center w-full">
                            <div className="text-[11px] uppercase tracking-widest text-[#5f6e55] mb-2 font-semibold">Information Out | Internal Needs</div>
                            <div className="w-full flex flex-col items-center relative p-8 rounded-xl" style={{ maxWidth: '420px', background: 'linear-gradient(180deg, #d4c4a8 0%, #c9b896 50%, #bfae84 100%)' }}>
                                {visualOrder.map((level, index) => {
                                    const status = getLevelStatus(level.level);
                                    let statusIndicator = null;
                                    if (status) {
                                        if (status.avgExp >= 4) statusIndicator = '✓';
                                        else if (status.avgExp <= 2) statusIndicator = '!';
                                    }
                                    
                                    // Calculate trapezoid dimensions for true pyramid look
                                    const topWidth = 8 + (index * 15);
                                    const bottomWidth = 23 + (index * 15);
                                    const isTop = index === 0;
                                    const isSelected = activeLevel === level.level;
                                    
                                    const bgColor = level.hex;
                                    
                                    // Shorter labels for narrow tiers
                                    const shortTitle = level.level === 6 ? 'Innovation' : level.title;
                                    const shortSubtitle = level.level === 6 ? '"Thinker"' : level.subtitle;
                                    
                                    return (
                                        <div 
                                            key={level.level}
                                            onClick={() => setActiveLevel(activeLevel === level.level ? null : level.level)}
                                            className="relative cursor-pointer transition-all duration-200 w-full flex justify-center"
                                            style={{ 
                                                marginTop: isTop ? '0' : '-2px',
                                                zIndex: isSelected ? 30 : (10 - index),
                                                filter: isSelected ? 'brightness(1.15) drop-shadow(0 0 8px rgba(0,0,0,0.4))' : 'brightness(1)',
                                                transform: isSelected ? 'scale(1.03)' : 'scale(1)'
                                            }}
                                        >
                                            <div 
                                                className="text-white flex flex-col justify-end items-center text-center transition-all duration-200 pb-1"
                                                style={{ 
                                                    width: '100%',
                                                    height: isTop ? '85px' : '50px',
                                                    clipPath: isTop 
                                                        ? `polygon(50% 0%, ${50 + bottomWidth/2}% 100%, ${50 - bottomWidth/2}% 100%)`
                                                        : `polygon(${50 - topWidth/2}% 0%, ${50 + topWidth/2}% 0%, ${50 + bottomWidth/2}% 100%, ${50 - bottomWidth/2}% 100%)`,
                                                    background: `linear-gradient(180deg, ${bgColor} 0%, ${bgColor}dd 100%)`,
                                                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)'
                                                }}
                                            >
                                                <div className={`font-bold drop-shadow-sm ${isTop ? 'text-[11px] leading-tight' : 'text-xs'}`}>
                                                    {statusIndicator && <span className="mr-1">{statusIndicator}</span>}
                                                    {shortTitle}
                                                </div>
                                                <div className={`opacity-90 hidden sm:block drop-shadow-sm ${isTop ? 'text-[9px]' : 'text-[10px]'}`}>{shortSubtitle}</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="text-[11px] uppercase tracking-widest text-[#5f6e55] mt-2 font-semibold">Information In | External Needs</div>
                            <p className="mt-4 text-xs text-slate-500">Detailers' Needs Hierarchy &copy; Jeremiah Griffith</p>
                        </div>
                        <div>
                            {activeLevel ? (
                                <div className="animate-fadeIn bg-slate-50 p-6 rounded-lg border border-slate-200 shadow-inner sticky top-24">
                                    {(() => {
                                        const level = HIERARCHY_LEVELS.find(l => l.level === activeLevel);
                                        const status = getLevelStatus(level.level);
                                        
                                        let narrative = null;
                                        if (status) {
                                            narrative = LAYER_NARRATIVES.getNarrative(level.level, status.avgExp, status.avgPas);
                                        }

                                        return (
                                            <>
                                                <div className="flex items-center gap-3 mb-3">
                                                    <div className={`w-3 h-10 rounded ${level.color}`}></div>
                                                    <div>
                                                        <h3 className={`text-xl font-bold ${level.textColor}`}>{level.title}</h3>
                                                        <p className="text-xs text-slate-500 uppercase tracking-wider">{level.subtitle}</p>
                                                    </div>
                                                </div>
                                                
                                                {narrative && (
                                                    <div className={`mb-4 p-4 rounded-lg border ${narrative.color}`}>
                                                        <div className="flex justify-between items-start mb-2">
                                                            <strong className="block text-sm font-bold flex items-center gap-2">
                                                                <span>{narrative.icon}</span>
                                                                {narrative.title}
                                                            </strong>
                                                            <div className="flex gap-2">
                                                                <span className="text-xs px-2 py-0.5 bg-white/50 rounded-full font-mono">E: {status.avgExp.toFixed(1)}</span>
                                                                <span className="text-xs px-2 py-0.5 bg-white/50 rounded-full font-mono">P: {status.avgPas.toFixed(1)}</span>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm leading-relaxed opacity-90 mb-3">{narrative.baseMessage}</p>
                                                        <div className={`text-xs p-2 rounded ${narrative.tier === 'mastery' || narrative.tier === 'proficient' ? 'bg-white/30' : 'bg-white/50'} border-t border-white/20`}>
                                                            <p className="leading-relaxed">{narrative.gapModifier}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                <p className="text-slate-700 mb-4 italic">"{level.mission}"</p>
                                                
                                                <div className="bg-white p-4 rounded border border-slate-100 mb-4">
                                                    <h4 className="font-bold text-slate-800 mb-1 text-sm flex items-center gap-2"><Icons.Layers size={16} className="text-slate-500"/> What this level needs</h4>
                                                    <p className="text-xs text-slate-500 mb-3">{level.level <= 3 ? 'External: the project and your team hand you these.' : 'Internal: these are yours to grow.'}</p>
                                                    <ul className="space-y-2">
                                                        {level.needs.map(item => (
                                                            <li key={item} className="text-sm text-slate-600 flex items-start gap-2">
                                                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: level.hex }}></span>
                                                                {item}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                <div className="bg-white p-4 rounded border border-slate-100">
                                                    <h4 className="font-bold text-slate-800 mb-3 text-sm flex items-center gap-2"><Icons.CheckCircle size={16} className="text-green-500"/> What the Compass scores here</h4>
                                                    <ul className="space-y-2">
                                                        {level.items.map(item => (
                                                            <li key={item} className="text-sm text-slate-600 flex items-start gap-2">
                                                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0"></span>
                                                                {item}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            ) : (
                                <div className="text-center text-slate-400 p-12 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center h-full">
                                    <div className="bg-slate-50 p-4 rounded-full mb-4">
                                        <Icons.Info size={32} className="text-slate-300" />
                                    </div>
                                    <p className="text-lg font-medium text-slate-500">Explore the Hierarchy</p>
                                    <p className="text-sm">Click a pyramid layer to view details.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            );
        };

        const ServicesSection = () => {
            const [expandedItem, setExpandedItem] = useState(null);
            const standardCategories = [
                { key: 'field', title: 'Field Services', icon: Icons.Target, color: 'text-green-600' },
                { key: 'shop', title: 'Shop Services', icon: Icons.Layers, color: 'text-blue-600' },
                { key: 'coordination', title: 'Coordination Services', icon: Icons.Activity, color: 'text-orange-600' },
                { key: 'schedules', title: 'Schedules & BOMs', icon: Icons.FileText, color: 'text-purple-600' }
            ];

            return (
                <div className="bg-white rounded-xl shadow-lg p-6 animate-fadeIn max-w-6xl mx-auto">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2 flex items-center gap-2"><Icons.BookOpen className="text-indigo-600" /> What a detailing team delivers</h2>
                    <p className="text-slate-500 mb-8 max-w-3xl">A reference for the work a mature detailing and VDC group provides to the field, the shop and the coordination table. Use it to see where your skills plug in. If you're building out this kind of team, <a href="mailto:jeremiah@jgriffithtech.com?subject=Detailing%20team%20deliverables" className="text-blue-700 underline underline-offset-2">I'm happy to talk it through</a>.</p>
                    
                    {/* Standard Services */}
                    <div className="mb-10">
                        <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-slate-200">
                            <div className="bg-slate-100 p-2 rounded-lg">
                                <Icons.CheckCircle size={24} className="text-slate-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-700">Standard Deliverables</h3>
                                <p className="text-sm text-slate-500">Core services included in typical project scopes</p>
                            </div>
                        </div>
                        {standardCategories.map(cat => (
                            <div key={cat.key} className="mb-8">
                                <h4 className={`text-lg font-bold ${cat.color} mb-4 flex items-center gap-2`}><cat.icon size={20} /> {cat.title}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {MENU_OF_SERVICES[cat.key].map(item => (
                                        <div key={item.name} onClick={() => setExpandedItem(expandedItem === item.name ? null : item.name)} className={`p-4 border rounded-lg cursor-pointer transition-all ${expandedItem === item.name ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-slate-200 bg-slate-50 hover:border-blue-300'}`}>
                                            <h5 className="font-bold text-slate-800">{item.name}</h5>
                                            <p className="text-sm text-slate-600">{item.details}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Specialty Services */}
                    <div>
                        <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-amber-200">
                            <div className="bg-amber-100 p-2 rounded-lg">
                                <Icons.Zap size={24} className="text-amber-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-amber-700">Specialty Services</h3>
                                <p className="text-sm text-slate-500">On-request deliverables for specific project needs</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {SPECIALTY_SERVICES.map(item => (
                                <div key={item.name} onClick={() => setExpandedItem(expandedItem === item.name ? null : item.name)} className={`p-4 border rounded-lg cursor-pointer transition-all ${expandedItem === item.name ? 'border-amber-500 bg-amber-50 shadow-md' : 'border-amber-200 bg-amber-50/50 hover:border-amber-400'}`}>
                                    <div className="flex justify-between items-start mb-1">
                                        <h5 className="font-bold text-slate-800">{item.name}</h5>
                                        <span className="text-xs px-2 py-0.5 bg-amber-200 text-amber-800 rounded-full font-medium">{item.category}</span>
                                    </div>
                                    <p className="text-sm text-slate-600">{item.details}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            );
        };

        // --- GUIDE (how scoring works, privacy) ---
        const GuideModal = ({ onClose }) => (
            <div className="fixed inset-0 z-[60] bg-slate-900/70 flex items-center justify-center p-4 no-print" onClick={onClose}>
                <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-8" onClick={e => e.stopPropagation()}>
                    <div className="flex items-start justify-between mb-6">
                        <h2 className="text-2xl font-bold text-slate-900">How the Compass works</h2>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-2xl leading-none" aria-label="Close">&times;</button>
                    </div>
                    <div className="space-y-5 text-slate-700 leading-relaxed">
                        <div>
                            <h3 className="font-bold text-slate-900 mb-1">Two scores per skill</h3>
                            <p><span className="font-semibold">Expertise</span> is what you can do today without help. <span className="font-semibold">Passion</span> is how much you want to do more of it. Both run 1 to 5. Be honest; nobody sees this but you.</p>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 mb-1">What the report tells you</h3>
                            <p>Your scores roll up by category and by level of the Detailer's Needs Hierarchy. Where expertise and passion line up, you get an archetype (where you naturally fit on a team). Where they split, the report flags it: high passion with low expertise is a growth target, high expertise with low passion is a burnout risk worth talking about.</p>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 mb-1">The hierarchy</h3>
                            <p>Like Maslow's pyramid, the lower levels come first. Field and shop knowledge, coordination and standards hold up everything above them. Automation on a weak foundation just makes mistakes faster.</p>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 mb-1">Using it with a mentor or lead</h3>
                            <p>Save your profile as a file, retake it in six months, and compare. Bring the report to a one-on-one; the "focus next" items make a good agenda.</p>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 mb-1">Privacy</h3>
                            <p>Everything runs in your browser. Your answers are kept on this device so you can pick up where you left off, and are never sent to a server. Save downloads a .json file you control. Clear your progress any time from this window.</p>
                        </div>
                    </div>
                </div>
            </div>
        );

        const STORAGE_KEY = 'jgt-detailers-compass-v1';
        const readSaved = () => {
            try { const raw = window.localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
        };

        const App = () => {
            const [view, setView] = useState('intro');
            const [scores, setScores] = useState({});
            const [hasSaved, setHasSaved] = useState(() => { const s = readSaved(); return !!(s && Object.keys(s).length); });
            const [showGuide, setShowGuide] = useState(false);
            const fileInputRef = useRef(null);

            useEffect(() => {
                if (Object.keys(scores).length === 0) return;
                try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scores)); } catch (e) { /* storage unavailable: autosave is a convenience only */ }
            }, [scores]);

            useEffect(() => { window.scrollTo(0, 0); }, [view]);

            const handleResume = () => {
                const saved = readSaved();
                if (saved && Object.keys(saved).length) { setScores(saved); setView('assess'); }
            };

            const handleClear = () => {
                if (!window.confirm("Clear your saved progress from this browser? Any .json file you saved is not affected.")) return;
                try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { }
                setScores({}); setHasSaved(false); setShowGuide(false); setView('intro');
            };

            const handleSave = () => {
                if (Object.keys(scores).length === 0) { alert("Please complete at least part of the assessment before saving."); return; }
                const dataStr = JSON.stringify(scores, null, 2);
                const blob = new Blob([dataStr], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = `detailers_compass_profile_${new Date().toISOString().slice(0, 10)}.json`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            };

            const handleLoad = (event) => {
                const file = event.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const loadedScores = JSON.parse(e.target.result);
                        if (!loadedScores || typeof loadedScores !== 'object' || Array.isArray(loadedScores)) throw new Error('bad');
                        setScores(loadedScores);
                        setView('report');
                    } catch (error) { alert("That file doesn't look like a Compass profile."); }
                };
                reader.readAsText(file);
                event.target.value = '';
            };

            const Navigation = () => (
                <nav className="bg-slate-900 text-white p-4 shadow-xl sticky top-0 z-50 backdrop-blur-md bg-opacity-95 no-print">
                    <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 font-bold text-xl cursor-pointer hover:text-blue-300 transition-colors" onClick={() => setView('intro')}>
                            <div className="bg-blue-500 p-1.5 rounded-lg"><Icons.Compass className="text-slate-900" size={20} /></div>
                            <span className="hidden md:inline">Detailer's Compass</span>
                        </div>
                        <div className="flex items-center gap-2 md:gap-4">
                            <div className="flex gap-1 md:gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
                                {[{ id: 'assess', label: 'Assessment', icon: Icons.Activity }, { id: 'report', label: 'Report', icon: Icons.FileText }, { id: 'hierarchy', label: 'Hierarchy', icon: Icons.Layers }, { id: 'services', label: 'Deliverables', icon: Icons.BookOpen }].map(item => (
                                    <button key={item.id} onClick={() => setView(item.id)} title={item.label} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${view === item.id ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}>
                                        <item.icon size={16} /> <span className="hidden lg:inline">{item.label}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="h-6 w-px bg-slate-700 mx-1"></div>
                            <button onClick={() => setShowGuide(true)} title="How it works" className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full"><Icons.HelpCircle size={20} /></button>
                            <button onClick={handleSave} title="Save profile (.json)" className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full"><Icons.Save size={20} /></button>
                            <button onClick={() => fileInputRef.current.click()} title="Load profile (.json)" className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full"><Icons.Upload size={20} /></button>
                        </div>
                    </div>
                </nav>
            );

            return (
                <div className="min-h-screen pb-10">
                    <input type="file" ref={fileInputRef} onChange={handleLoad} accept=".json,application/json" style={{ display: 'none' }} />
                    {view !== 'intro' && <Navigation />}
                    <main className="max-w-7xl mx-auto p-4 md:p-8">
                        {view === 'intro' && <IntroSection onStart={() => setView('assess')} onLoad={() => fileInputRef.current.click()} hasSaved={hasSaved} onResume={handleResume} />}
                        {view === 'assess' && <AssessmentSection scores={scores} setScores={setScores} onComplete={() => setView('report')} />}
                        {view === 'report' && (Object.keys(scores).length > 0 ? <ReportSection scores={scores} /> : <div className="flex flex-col items-center justify-center py-32 bg-white rounded-xl shadow-lg"><Icons.AlertCircle size={48} className="text-orange-500 mb-4" /><h3 className="text-2xl font-bold">No Data</h3><p className="text-slate-500 mb-6">Complete the assessment first.</p><button onClick={() => setView('assess')} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold">Go to Assessment</button></div>)}
                        {view === 'hierarchy' && <HierarchySection scores={scores} />}
                        {view === 'services' && <ServicesSection />}
                    </main>
                    <footer className="no-print text-center text-sm text-slate-500 pb-6 px-4">
                        <a href="/" className="hover:text-slate-800 underline underline-offset-2">Back to jgriffithtech.com</a>
                        <span className="mx-2">·</span>
                        <button onClick={() => setShowGuide(true)} className="hover:text-slate-800 underline underline-offset-2">How it works and privacy</button>
                        <span className="mx-2">·</span>
                        <span>The Detailer's Compass, free from JGriffith Tech</span>
                    </footer>
                    {showGuide && <div><GuideModal onClose={() => setShowGuide(false)} /><div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[61] no-print"><button onClick={handleClear} className="bg-white border border-slate-300 text-slate-600 hover:text-red-600 text-sm px-4 py-2 rounded-full shadow">Clear saved progress</button></div></div>}
                </div>
            );
        };

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);
    
