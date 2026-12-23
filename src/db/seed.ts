import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminUsers,
  clients,
  companySettings,
  jobPosts,
  mediaLibrary,
  projects,
  services,
  teamMembers,
  websiteSections,
} from './schema.ts';

export async function seedDatabase(force = false): Promise<{ seeded: boolean }> {
  try {
    const [{ value: settingsCount }] = await db.select({ value: count() }).from(companySettings);
    if (settingsCount > 0 && !force) {
      return { seeded: false };
    }

    // 1. Seed initial authorized super admin
    const initialAdminEmail = (process.env['INITIAL_ADMIN_EMAIL'] || 'mdronytalukder42@gmail.com').trim().toLowerCase();
    await db
      .insert(adminUsers)
      .values({
        email: initialAdminEmail,
        name: 'DCTC Administrator',
        role: 'super_admin',
        isActive: true,
      })
      .onConflictDoNothing({ target: adminUsers.email });

    // 2. Seed company settings
    if (settingsCount === 0) {
      await db.insert(companySettings).values({
        companyName: 'Dhaka Capital Trading Contracting',
        shortName: 'DCTC',
        tagline: 'Building Excellence... Delivering Trust.',
        logoUrl: '',
        faviconUrl: '',
        establishedDate: '29 April 2025',
        crNumber: '216081',
        poBox: '12929',
        location: 'Doha, Qatar',
        address: 'Doha, Qatar · P.O. Box: 12929',
        phonePrimary: '+974 70067858',
        phoneSecondary: '+974 33895115',
        whatsappNumber: '97470067858',
        email: 'dhakacapitaltc@gmail.com',
        workingHours: 'Saturday – Thursday, 8:00 AM – 6:00 PM',
        mapEmbedUrl: 'https://maps.google.com/maps?q=Doha,Qatar&t=&z=12&ie=UTF8&iwloc=&output=embed',
        heroTitle: 'Building Excellence... Delivering Trust.',
        heroSubtitle:
          'Dhaka Capital Trading Contracting (DCTC) is a professionally managed contracting, MEP engineering, and manpower solutions provider serving commercial, residential, and industrial projects across Doha, Qatar.',
        heroImageUrl: '/assets/dctc/hero-hvac-engineers.jpg',
        aboutImageUrl: '/assets/dctc/doha-skyline-site.jpg',
        footerText:
          'Building Excellence... Delivering Trust. Dhaka Capital Trading Contracting, Doha, Qatar.',
        socialLinks: {
          linkedin: '',
          facebook: '',
          instagram: '',
          twitter: '',
        },
        stats: {
          established: '2025',
          employees: '40+',
          clients: '7+',
          projects: '7+',
        },
        seoTitle: 'DCTC – Dhaka Capital Trading Contracting | Doha, Qatar',
        seoDescription:
          'Dhaka Capital Trading Contracting (DCTC) delivers HVAC ducting, fire fighting, CHW piping, cladding, plumbing, and skilled manpower solutions across Qatar. CR No: 216081.',
        seoKeywords:
          'DCTC, Dhaka Capital Trading Contracting, Doha Qatar, HVAC Ducting, Fire Fighting Installation, CHW Pipe Installation, Cladding Installation, Plumbing Works, Manpower Supply',
        ogImageUrl: '/assets/dctc/hero-hvac-engineers.jpg',
      });
    }

    // 3. Seed 6 Services from DCTC PDF
    const [{ value: servicesCount }] = await db.select({ value: count() }).from(services);
    if (servicesCount === 0) {
      await db.insert(services).values([
        {
          slug: 'hvac-ducting-installation',
          title: 'HVAC Ducting Installation',
          iconName: 'Wind',
          imageUrl: '/assets/dctc/hero-hvac-engineers.jpg',
          shortDescription:
            'Precision fabrication support, installation, sealing, and testing of galvanized and insulated HVAC ductwork for commercial, residential, and industrial buildings.',
          detailedDescription:
            'Our dedicated HVAC technicians and supervisors execute complete ductwork installation in full compliance with project specifications and Qatar Civil Defence / ASHRAE-aligned site standards. From main riser shafts and plant rooms to tenant fit-out distribution ducts, DCTC delivers airtight, aligned, and cleanly insulated airflow systems on schedule.',
          capabilities: [
            'GI, pre-insulated, and spiral ductwork erection',
            'VCD, fire damper, and grille/diffuser installation',
            'Thermal & acoustic insulation wrapping',
            'Pressure testing coordination and snag clearance',
          ],
          galleryImages: [
            '/assets/dctc/hero-hvac-engineers.jpg',
            '/assets/dctc/chw-piping-ducting.jpg',
          ],
          displayOrder: 1,
          isPublished: true,
        },
        {
          slug: 'fire-fighting-installation',
          title: 'Fire Fighting Installation',
          iconName: 'Flame',
          imageUrl: '/assets/dctc/fire-fighting-valves.jpg',
          shortDescription:
            'Safe, code-compliant installation of sprinkler networks, gate valves, hose reels, and fire protection piping supervised by qualified MEP personnel.',
          detailedDescription:
            'DCTC supports fire protection contractors and main MEP packages across Qatar with disciplined piping crews skilled in grooved, threaded, and flanged fire fighting networks. Every joint, valve assembly, and hanger is installed with zero-accident rigor and inspected ahead of hydrostatic pressure testing.',
          capabilities: [
            'Sprinkler branch and main header piping',
            'Gate valve, check valve, and zone control assemblies',
            'Fire hose reel cabinets and landing valves',
            'Hydrostatic pressure testing support',
          ],
          galleryImages: ['/assets/dctc/fire-fighting-valves.jpg'],
          displayOrder: 2,
          isPublished: true,
        },
        {
          slug: 'chw-pipe-installation',
          title: 'CHW Pipe Installation',
          iconName: 'ThermometerSnowflake',
          imageUrl: '/assets/dctc/chw-piping-ducting.jpg',
          shortDescription:
            'Chilled water (CHW) supply and return piping installation, bracket fabrication, valve hookups, and vapor-barrier insulation across towers and facilities.',
          detailedDescription:
            'Our mechanical pipefitters deliver accurate routing, alignment, and mounting for chilled water networks serving AHUs, FCUs, and chiller plants. We maintain strict quality control across supports, expansion loops, flushing readiness, and aluminum/vapor-barrier insulation finishes.',
          capabilities: [
            'Chilled water header and riser pipework',
            'AHU & FCU valve package hookups',
            'Pipe support brackets and anti-vibration mounts',
            'Chilled water thermal insulation & cladding',
          ],
          galleryImages: [
            '/assets/dctc/chw-piping-ducting.jpg',
            '/assets/dctc/fire-fighting-valves.jpg',
          ],
          displayOrder: 3,
          isPublished: true,
        },
        {
          slug: 'cladding-installation',
          title: 'Cladding Installation',
          iconName: 'Layers',
          imageUrl: '/assets/dctc/outdoor-duct-cladding.jpg',
          shortDescription:
            'Weatherproof aluminum and galvanized cladding installation over outdoor ductwork, insulated chilled water pipes, and rooftop mechanical plant assets.',
          detailedDescription:
            'Built to endure Qatar’s demanding climate, DCTC cladding teams protect external HVAC ducts, plant room piping, and thermal insulation layers with clean, watertight metal jacketing and precise seam finishing. We also perform interior mineral wool and gypsum partition cladding works.',
          capabilities: [
            'Aluminum jacketing over outdoor ducts and pipes',
            'Weatherproof sealing and joint finishing',
            'Internal thermal & acoustic wall insulation',
            'Gypsum board & partition lining works',
          ],
          galleryImages: [
            '/assets/dctc/outdoor-duct-cladding.jpg',
            '/assets/dctc/cladding-insulation.jpg',
          ],
          displayOrder: 4,
          isPublished: true,
        },
        {
          slug: 'plumbing-works',
          title: 'Plumbing Works',
          iconName: 'Droplets',
          imageUrl: '/assets/dctc/qa-engineering-team.jpg',
          shortDescription:
            'Complete domestic water supply, drainage, sanitary fixture installation, and pump room piping support for residential, retail, and commercial developments.',
          detailedDescription:
            'Our experienced plumbing technicians handle first-fix, second-fix, and final commissioning support across PPR, uPVC, HDPE, and copper water systems. We prioritize neat routing, slope verification, leak-free testing, and clean handover documentation.',
          capabilities: [
            'Cold & hot water supply distribution lines',
            'Drainage, waste, and vent (DWV) systems',
            'Sanitary ware & bathroom fit-out fixing',
            'Booster pump and water tank connections',
          ],
          galleryImages: [
            '/assets/dctc/qa-engineering-team.jpg',
            '/assets/dctc/fire-fighting-valves.jpg',
          ],
          displayOrder: 5,
          isPublished: true,
        },
        {
          slug: 'manpower-supply',
          title: 'Manpower Supply',
          iconName: 'Users',
          imageUrl: '/assets/dctc/manpower-formwork.jpg',
          shortDescription:
            'Rapid deployment of vetted, PPE-equipped skilled technicians, MEP helpers, supervisors, and civil construction workers across project sites in Qatar.',
          detailedDescription:
            'With a growing workforce of 40+ disciplined staff and tradespeople, DCTC supplies dependable manpower tailored to peak construction demands. Every worker receives safety induction, proper PPE, and active supervision so client schedules stay on track.',
          capabilities: [
            'HVAC ductmen, insulators & pipefitters',
            'Fire fighting & plumbing technicians',
            'Civil helpers, formwork & gypsum workers',
            'Site supervisors & HSE-inducted crews',
          ],
          galleryImages: [
            '/assets/dctc/manpower-formwork.jpg',
            '/assets/dctc/doha-skyline-site.jpg',
          ],
          displayOrder: 6,
          isPublished: true,
        },
      ]);
    }

    // 4. Seed 7 Clients from DCTC PDF
    const [{ value: clientsCount }] = await db.select({ value: count() }).from(clients);
    let seededClients: Array<{ id: number; name: string }> = [];
    if (clientsCount === 0) {
      seededClients = await db
        .insert(clients)
        .values([
          {
            name: 'MAXIM TRADING & CONTRACTING CO.',
            logoUrl: '/assets/dctc/client-maxim.svg',
            description: 'Trading and contracting partner listed in the official DCTC Company Profile.',
            displayOrder: 1,
            isActive: true,
          },
          {
            name: 'CHARLES CROSS – LONDON',
            logoUrl: '/assets/dctc/client-charles-cross.svg',
            description: 'Interior design and architectural partner listed in the official DCTC Company Profile.',
            displayOrder: 2,
            isActive: true,
          },
          {
            name: 'BLUU FITOUT',
            logoUrl: '/assets/dctc/client-bluu.svg',
            description: 'Commercial fit-out client listed in the official DCTC Company Profile.',
            displayOrder: 3,
            isActive: true,
          },
          {
            name: 'LIGHTNING ELECTROMECHANICAL',
            logoUrl: '/assets/dctc/client-lightning.jpg',
            description: 'Electromechanical contracting partner listed in the official DCTC Company Profile.',
            displayOrder: 4,
            isActive: true,
          },
          {
            name: 'ANION',
            logoUrl: '/assets/dctc/client-anion.jpg',
            description: 'Construction and contracting client listed in the official DCTC Company Profile.',
            displayOrder: 5,
            isActive: true,
          },
          {
            name: 'PRO FOR FIRE FIGHTING',
            logoUrl: '/assets/dctc/client-pro-fire.jpg',
            description: 'Fire protection systems specialist listed in the official DCTC Company Profile.',
            displayOrder: 6,
            isActive: true,
          },
          {
            name: 'TEO EXPERTISE',
            logoUrl: '/assets/dctc/client-teo.jpg',
            description: 'Interior engineering client listed in the official DCTC Company Profile.',
            displayOrder: 7,
            isActive: true,
          },
        ])
        .returning({ id: clients.id, name: clients.name });
    } else {
      seededClients = await db.select({ id: clients.id, name: clients.name }).from(clients);
    }

    const findClientId = (fragment: string) =>
      seededClients.find((c) => c.name.toUpperCase().includes(fragment.toUpperCase()))?.id ?? null;

    // 5. Seed Projects strictly linked to the 7 verified PDF clients & core services (no invented contract values)
    const [{ value: projectsCount }] = await db.select({ value: count() }).from(projects);
    if (projectsCount === 0) {
      await db.insert(projects).values([
        {
          slug: 'maxim-mep-contracting-support',
          name: 'MEP & Contracting Workforce Package',
          clientId: findClientId('MAXIM'),
          clientName: 'MAXIM TRADING & CONTRACTING CO.',
          location: 'Doha, Qatar',
          category: 'completed',
          status: 'published',
          sector: 'Commercial',
          serviceType: 'HVAC Ducting Installation',
          shortDescription:
            'HVAC ducting, mechanical site execution, and skilled manpower support delivered for Maxim Trading & Contracting Co.',
          description:
            'DCTC collaborated with Maxim Trading & Contracting Co. as listed in our official company profile, providing disciplined site technicians, safety-inducted MEP crews, and coordinated execution across ductwork and building services installation scopes.',
          scopeDetails:
            'Skilled manpower deployment, galvanized ductwork support, site supervision, and HSE compliance aligned with Qatar regulations.',
          startDate: '2025-05',
          completionDate: '2025-08',
          coverImage: '/assets/dctc/hero-hvac-engineers.jpg',
          galleryImages: [
            '/assets/dctc/hero-hvac-engineers.jpg',
            '/assets/dctc/qa-engineering-team.jpg',
          ],
          isFeatured: true,
          displayOrder: 1,
        },
        {
          slug: 'charles-cross-london-interior-mep',
          name: 'Interior Fit-Out MEP & Gypsum Support',
          clientId: findClientId('CHARLES CROSS'),
          clientName: 'CHARLES CROSS – LONDON',
          location: 'Doha, Qatar',
          category: 'completed',
          status: 'published',
          sector: 'Commercial',
          serviceType: 'Cladding Installation',
          shortDescription:
            'Precision interior cladding, thermal insulation, and fit-out coordination for Charles Cross – London.',
          description:
            'Supporting Charles Cross – London projects referenced in the DCTC company profile, our technical staff delivered interior insulation, partition preparation, and coordinated MEP finishing works to strict architectural quality expectations.',
          scopeDetails:
            'Interior thermal & acoustic insulation, gypsum works, finishing supervision, and quality assurance inspection.',
          startDate: '2025-05',
          completionDate: '2025-09',
          coverImage: '/assets/dctc/cladding-insulation.jpg',
          galleryImages: [
            '/assets/dctc/cladding-insulation.jpg',
            '/assets/dctc/commercial-tower-2.jpg',
          ],
          isFeatured: true,
          displayOrder: 2,
        },
        {
          slug: 'bluu-fitout-commercial-services',
          name: 'Commercial Fit-Out Ducting & Manpower',
          clientId: findClientId('BLUU'),
          clientName: 'BLUU FITOUT',
          location: 'Doha, Qatar',
          category: 'completed',
          status: 'published',
          sector: 'Commercial',
          serviceType: 'Manpower Supply',
          shortDescription:
            'Mechanical services support and dedicated fit-out installation crews delivered for Bluu Fitout.',
          description:
            'As one of the key clients featured in DCTC’s official company profile, Bluu Fitout partnered with our team for dependable MEP installation crews, safe site practices, and timely commercial fit-out execution.',
          scopeDetails:
            'Fit-out technical manpower, HVAC coordination, ceiling-void services support, and daily site supervision.',
          startDate: '2025-06',
          completionDate: '2025-09',
          coverImage: '/assets/dctc/commercial-tower-1.jpg',
          galleryImages: [
            '/assets/dctc/commercial-tower-1.jpg',
            '/assets/dctc/project-planning.jpg',
          ],
          isFeatured: true,
          displayOrder: 3,
        },
        {
          slug: 'lightning-electromechanical-chw-piping',
          name: 'CHW Piping & Insulated Ductwork Installation',
          clientId: findClientId('LIGHTNING'),
          clientName: 'LIGHTNING ELECTROMECHANICAL',
          location: 'Doha, Qatar',
          category: 'completed',
          status: 'published',
          sector: 'Industrial',
          serviceType: 'CHW Pipe Installation',
          shortDescription:
            'Chilled water piping, thermal insulation wrapping, and elevated mechanical installation for Lightning Electromechanical.',
          description:
            'In partnership with Lightning Electromechanical, DCTC deployed harnessed mechanical technicians to execute high-level insulated ductwork and chilled water piping support with rigorous adherence to site safety and quality workmanship.',
          scopeDetails:
            'High-level scissor-lift installation, CHW pipe & duct insulation wrapping, vapor sealing, and supervisor sign-off.',
          startDate: '2025-06',
          completionDate: '2025-10',
          coverImage: '/assets/dctc/chw-piping-ducting.jpg',
          galleryImages: [
            '/assets/dctc/chw-piping-ducting.jpg',
            '/assets/dctc/outdoor-duct-cladding.jpg',
          ],
          isFeatured: true,
          displayOrder: 4,
        },
        {
          slug: 'anion-construction-cladding-package',
          name: 'External Duct Cladding & Site Construction',
          clientId: findClientId('ANION'),
          clientName: 'ANION',
          location: 'Doha, Qatar',
          category: 'completed',
          status: 'published',
          sector: 'Industrial',
          serviceType: 'Cladding Installation',
          shortDescription:
            'Weatherproof rooftop duct cladding and civil support operations for Anion.',
          description:
            'DCTC supported Anion with external cladding installation teams and construction manpower across mechanical rooftop systems, ensuring durable protective jacketing built for Qatar’s climate.',
          scopeDetails:
            'Outdoor duct cladding assembly, seam sealing, structural bracket checking, and site safety enforcement.',
          startDate: '2025-07',
          completionDate: '2025-10',
          coverImage: '/assets/dctc/outdoor-duct-cladding.jpg',
          galleryImages: [
            '/assets/dctc/outdoor-duct-cladding.jpg',
            '/assets/dctc/manpower-formwork.jpg',
          ],
          isFeatured: true,
          displayOrder: 5,
        },
        {
          slug: 'pro-fire-fighting-valve-piping',
          name: 'Fire Fighting Valve & Piping Installation',
          clientId: findClientId('PRO FOR FIRE'),
          clientName: 'PRO FOR FIRE FIGHTING',
          location: 'Doha, Qatar',
          category: 'completed',
          status: 'published',
          sector: 'Commercial',
          serviceType: 'Fire Fighting Installation',
          shortDescription:
            'Flanged gate valve assembly, pressure line installation, and HSE-supervised fire protection works for Pro For Fire Fighting.',
          description:
            'Working alongside Pro For Fire Fighting, DCTC technicians assembled and inspected flanged fire protection valves and header pipework under strict protective equipment and zero-accident site protocols.',
          scopeDetails:
            'Valve installation, flange bolting and alignment, checklist inspection, and pressure-test readiness.',
          startDate: '2025-07',
          completionDate: '2025-11',
          coverImage: '/assets/dctc/fire-fighting-valves.jpg',
          galleryImages: [
            '/assets/dctc/fire-fighting-valves.jpg',
            '/assets/dctc/scaffolding-safety.jpg',
          ],
          isFeatured: true,
          displayOrder: 6,
        },
        {
          slug: 'teo-expertise-interiors-plumbing-mep',
          name: 'Interiors MEP & Plumbing Coordination',
          clientId: findClientId('TEO EXPERTISE'),
          clientName: 'TEO EXPERTISE',
          location: 'Doha, Qatar',
          category: 'completed',
          status: 'published',
          sector: 'Residential',
          serviceType: 'Plumbing Works',
          shortDescription:
            'Interior engineering support, plumbing installation, and skilled workforce deployment for Teo Expertise.',
          description:
            'DCTC provided interior contracting support for Teo Expertise, integrating plumbing works, technical coordination, and trained site workers to meet architectural specifications cleanly and reliably.',
          scopeDetails:
            'Interior plumbing support, engineering drawing coordination, quality checks, and finishing manpower.',
          startDate: '2025-08',
          completionDate: '2025-11',
          coverImage: '/assets/dctc/doha-skyline-site.jpg',
          galleryImages: [
            '/assets/dctc/doha-skyline-site.jpg',
            '/assets/dctc/qa-engineering-team.jpg',
          ],
          isFeatured: false,
          displayOrder: 7,
        },
      ]);
    }

    // 6. Seed 4 Team Members from DCTC PDF
    const [{ value: teamCount }] = await db.select({ value: count() }).from(teamMembers);
    if (teamCount === 0) {
      await db.insert(teamMembers).values([
        {
          fullName: 'Rubel Gharami',
          designation: 'Managing Director',
          department: 'Executive Leadership',
          bio: 'Leading Dhaka Capital Trading Contracting (DCTC) with a focus on integrity, professionalism, workplace safety, and long-term client partnerships across Qatar.',
          photoUrl: '/assets/dctc/team-rubel-gharami.jpg',
          email: 'dhakacapitaltc@gmail.com',
          phone: '+974 70067858',
          displayOrder: 1,
          isActive: true,
        },
        {
          fullName: 'Saifam Taufique',
          designation: 'MEP Engineer',
          department: 'Engineering',
          bio: 'Oversees mechanical, HVAC ducting, CHW piping, plumbing, and fire fighting installation standards, ensuring work adheres to approved drawings and client specifications.',
          photoUrl: '/assets/dctc/team-saifam-taufique.jpg',
          email: 'dhakacapitaltc@gmail.com',
          phone: '+974 33895115',
          displayOrder: 2,
          isActive: true,
        },
        {
          fullName: 'Siraj Hosen Rony',
          designation: 'PRO & HR Administration Officer',
          department: 'Administration & HR',
          bio: 'Manages government relations, workforce administration, recruitment, and mobilization to keep DCTC’s 40+ employees compliant and supported on every site.',
          photoUrl: '/assets/dctc/team-siraj-rony.jpg',
          email: 'dhakacapitaltc@gmail.com',
          phone: '+974 70067858',
          displayOrder: 3,
          isActive: true,
        },
        {
          fullName: 'Islam Hossen',
          designation: 'Supervisor',
          department: 'Site Operations',
          bio: 'Coordinates daily field crews, safety toolbox talks, PPE compliance, and task execution to maintain zero-accident productivity and on-time delivery.',
          photoUrl: '/assets/dctc/team-islam-hossen.jpg',
          email: 'dhakacapitaltc@gmail.com',
          phone: '+974 33895115',
          displayOrder: 4,
          isActive: true,
        },
      ]);
    }

    // 7. Seed Website Sections (100% authentic copy from DCTC Company Profile PDF)
    const [{ value: sectionsCount }] = await db.select({ value: count() }).from(websiteSections);
    if (sectionsCount === 0) {
      await db.insert(websiteSections).values([
        {
          sectionKey: 'md_message',
          title: 'Message from the Managing Director',
          subtitle: 'Welcome to Our Company',
          content:
            'Welcome to Dhaka Capital Trading Contracting (DCTC). It gives me great pleasure to introduce our company as one of the emerging contracting and manpower solution providers in the State of Qatar.\n\nSince our establishment, we have remained committed to delivering high-quality services with integrity, professionalism, and excellence. Our dedicated team works tirelessly to ensure every project is completed safely, efficiently, and to the highest standards.\n\nWe believe that our success is built on trust, quality, innovation, and long-term relationships with our clients. Thank you for your trust and confidence in DCTC.',
          items: [{ author: 'Rubel Gharami', role: 'Managing Director' }],
          imageUrl: '/assets/dctc/manpower-formwork.jpg',
          isVisible: true,
          displayOrder: 1,
        },
        {
          sectionKey: 'company_overview',
          title: 'Company Overview',
          subtitle: 'About DCTC',
          content:
            'Dhaka Capital Trading Contracting (DCTC) is a professionally managed contracting company established on 29 April 2025 in Doha, Qatar.\n\nWe specialize in construction support services, engineering solutions, manpower supply, plumbing, HVAC ducting, fire fighting installation, gypsum works, cladding installation, and civil construction.\n\nAlthough we are a newly established company, our experienced workforce and management team are committed to delivering quality workmanship, maintaining international safety standards, and exceeding client expectations.\n\nToday, DCTC proudly serves commercial, residential, and industrial projects across Qatar with reliability, professionalism, and dedication.',
          items: [
            { label: 'Established', value: '29 April 2025' },
            { label: 'Based In', value: 'Doha, Qatar' },
            { label: 'CR Number', value: '216081' },
            { label: 'Sectors', value: 'Commercial · Residential · Industrial' },
          ],
          imageUrl: '/assets/dctc/doha-skyline-site.jpg',
          isVisible: true,
          displayOrder: 2,
        },
        {
          sectionKey: 'vision_mission',
          title: 'Vision & Mission',
          subtitle: 'What Drives Us',
          content:
            "To become one of Qatar's most trusted and respected contracting companies by delivering innovative engineering solutions, exceptional workmanship, and outstanding customer satisfaction.",
          items: [
            { text: 'Deliver projects on time.' },
            { text: 'Maintain the highest quality standards.' },
            { text: 'Ensure workplace safety.' },
            { text: 'Build long-term partnerships.' },
            { text: 'Develop skilled manpower.' },
            { text: 'Continuously improve our services.' },
            { text: 'Exceed customer expectations.' },
          ],
          imageUrl: '/assets/dctc/commercial-tower-1.jpg',
          isVisible: true,
          displayOrder: 3,
        },
        {
          sectionKey: 'core_values',
          title: 'Our Core Values',
          subtitle: 'What We Stand For',
          content: 'Eight guiding principles shape every engineering package, site inspection, and client partnership at DCTC.',
          items: [
            { number: '01', label: 'Integrity' },
            { number: '02', label: 'Professionalism' },
            { number: '03', label: 'Quality' },
            { number: '04', label: 'Innovation' },
            { number: '05', label: 'Commitment' },
            { number: '06', label: 'Safety' },
            { number: '07', label: 'Teamwork' },
            { number: '08', label: 'Customer Satisfaction' },
          ],
          imageUrl: '',
          isVisible: true,
          displayOrder: 4,
        },
        {
          sectionKey: 'why_choose_us',
          title: 'Why Choose Us',
          subtitle: 'Our Advantage',
          content: 'Trusted execution backed by experienced engineers, disciplined supervisors, and strict HSE compliance.',
          items: [
            { title: 'Safety First', description: 'Strict compliance with HSE standards.', icon: 'ShieldCheck' },
            { title: 'Timely Completion', description: 'Projects completed within the agreed schedule.', icon: 'Clock' },
            { title: 'Reliable Service', description: 'Trusted by clients for dependable project execution.', icon: 'CheckCircle2' },
            { title: 'Competitive Pricing', description: 'High-quality services at affordable prices.', icon: 'BadgeDollarSign' },
            { title: 'Professional Team', description: 'Experienced engineers, supervisors, and skilled workers.', icon: 'HardHat' },
            { title: 'Quality Assurance', description: 'Delivering outstanding workmanship in every project.', icon: 'Award' },
          ],
          imageUrl: '',
          isVisible: true,
          displayOrder: 5,
        },
        {
          sectionKey: 'strengths',
          title: 'Our Strengths',
          subtitle: 'What Sets Us Apart',
          content: 'Operational foundations that allow DCTC to mobilize rapidly and maintain consistent workmanship across Qatar.',
          items: [
            { text: 'Skilled Workforce' },
            { text: 'Professional Management' },
            { text: 'Modern Equipment' },
            { text: 'Fast Project Execution' },
            { text: 'Competitive Pricing' },
            { text: 'Customer Focus' },
            { text: 'High Quality Workmanship' },
            { text: 'Strong Safety Culture' },
          ],
          imageUrl: '/assets/dctc/scaffolding-safety.jpg',
          isVisible: true,
          displayOrder: 6,
        },
        {
          sectionKey: 'hse_policy',
          title: 'Health, Safety & Environment',
          subtitle: 'Safety Is Our Priority',
          content:
            "At Dhaka Capital Trading Contracting, safety is our highest priority.\n\nWe are committed to maintaining a safe and healthy working environment by following Qatar's health and safety regulations. Every employee receives proper safety guidance and works with appropriate protective equipment.\n\nOur goal: zero accidents while delivering quality services.",
          items: [
            { label: 'Our Goal', value: 'Zero accidents while delivering quality services.' },
            { label: 'PPE Compliance', value: '100% protective equipment on all active sites.' },
            { label: 'Regulations', value: "Strict adherence to Qatar's health and safety standards." },
          ],
          imageUrl: '/assets/dctc/fire-fighting-valves.jpg',
          isVisible: true,
          displayOrder: 7,
        },
        {
          sectionKey: 'quality_policy',
          title: 'Quality Policy',
          subtitle: 'Our Commitment',
          content:
            'Quality is the foundation of our business.\n\nWe are committed to delivering superior workmanship through continuous improvement, professional management, skilled manpower, and customer-focused services. Every project is completed according to approved standards, specifications, and client requirements.',
          items: [
            { label: 'Standards', value: 'Work completed according to approved drawings and specifications.' },
            { label: 'Assurance', value: 'Continuous supervisor inspections and client handover checks.' },
            { label: 'Improvement', value: 'Ongoing training for technical staff and skilled workers.' },
          ],
          imageUrl: '/assets/dctc/qa-engineering-team.jpg',
          isVisible: true,
          displayOrder: 8,
        },
        {
          sectionKey: 'org_structure',
          title: 'Organization Structure',
          subtitle: 'How We Are Organized',
          content: 'Clear chain of responsibility connecting executive leadership to skilled field teams on every project.',
          items: [
            { level: 1, role: 'Managing Director', note: 'Strategic leadership & client partnerships' },
            { level: 2, role: 'Operations Manager', note: 'Resource planning & project scheduling' },
            { level: 3, role: 'Project Engineer', note: 'MEP technical compliance & drawings' },
            { level: 4, role: 'Site Supervisor', note: 'Daily site coordination & HSE enforcement' },
            { level: 5, role: 'Administration', note: 'PRO, HR, documentation & mobilization' },
            { level: 6, role: 'Technical Staff', note: 'Specialized HVAC, piping & fire fighting' },
            { level: 7, role: 'Skilled Workers', note: 'Safe, disciplined field execution' },
          ],
          imageUrl: '/assets/dctc/cladding-insulation.jpg',
          isVisible: true,
          displayOrder: 9,
        },
        {
          sectionKey: 'future_goals',
          title: 'Future Goals',
          subtitle: 'Looking Ahead',
          content: 'Our strategic roadmap as we expand across Qatar’s commercial, residential, and industrial sectors.',
          items: [
            { number: '1', text: 'Expand our engineering capabilities.' },
            { number: '2', text: 'Increase skilled manpower.' },
            { number: '3', text: 'Deliver larger commercial projects.' },
            { number: '4', text: 'Build long-term client partnerships.' },
            { number: '5', text: "Become one of Qatar's leading contracting companies." },
          ],
          imageUrl: '/assets/dctc/project-planning.jpg',
          isVisible: true,
          displayOrder: 10,
        },
      ]);
    }

    // 8. Seed Job Posts aligned with DCTC's active services
    const [{ value: jobsCount }] = await db.select({ value: count() }).from(jobPosts);
    if (jobsCount === 0) {
      await db.insert(jobPosts).values([
        {
          title: 'HVAC Ducting Technician',
          department: 'MEP Operations',
          location: 'Doha, Qatar',
          employmentType: 'Full-time',
          description:
            'Install, align, seal, and insulate galvanized and pre-insulated HVAC ductwork across commercial and fit-out sites in Doha, Qatar.',
          requirements:
            'Minimum 2 years hands-on GCC experience in HVAC duct installation. Ability to read shop drawings, work safely at heights, and follow PPE guidelines.',
          isActive: true,
          displayOrder: 1,
        },
        {
          title: 'Fire Fighting & CHW Pipefitter',
          department: 'Mechanical Engineering',
          location: 'Doha, Qatar',
          employmentType: 'Full-time',
          description:
            'Assemble grooved, threaded, and flanged fire fighting networks, gate valves, and chilled water piping packages in accordance with approved site drawings.',
          requirements:
            'Proven experience in fire sprinkler and CHW piping installation, valve hookups, and pressure testing support. Strong commitment to zero-accident safety practices.',
          isActive: true,
          displayOrder: 2,
        },
        {
          title: 'Site Supervisor (MEP)',
          department: 'Site Supervision',
          location: 'Doha, Qatar',
          employmentType: 'Full-time',
          description:
            'Supervise daily technical crews, conduct toolbox safety briefings, coordinate with main contractors, and ensure quality workmanship meets project timelines.',
          requirements:
            'Prior supervisory experience in MEP contracting in Qatar. Strong leadership, safety awareness, and daily progress reporting skills.',
          isActive: true,
          displayOrder: 3,
        },
      ]);
    }

    // 9. Seed Media Library with authentic assets extracted from DCTC PDF
    const [{ value: mediaCount }] = await db.select({ value: count() }).from(mediaLibrary);
    if (mediaCount === 0) {
      await db.insert(mediaLibrary).values([
        { title: 'DCTC HVAC Ducting Engineers', filename: 'hero-hvac-engineers.jpg', url: '/assets/dctc/hero-hvac-engineers.jpg', mimeType: 'image/jpeg', sizeBytes: 196236, category: 'service', altText: 'DCTC engineers installing galvanized HVAC ductwork' },
        { title: 'Doha Skyline Construction Site', filename: 'doha-skyline-site.jpg', url: '/assets/dctc/doha-skyline-site.jpg', mimeType: 'image/jpeg', sizeBytes: 117291, category: 'general', altText: 'Doha Qatar skyline with active construction crew' },
        { title: 'CHW Piping & Insulated Ducting', filename: 'chw-piping-ducting.jpg', url: '/assets/dctc/chw-piping-ducting.jpg', mimeType: 'image/jpeg', sizeBytes: 300389, category: 'project', altText: 'DCTC technicians working on insulated chilled water piping and ducting' },
        { title: 'Fire Fighting Valve Inspection', filename: 'fire-fighting-valves.jpg', url: '/assets/dctc/fire-fighting-valves.jpg', mimeType: 'image/jpeg', sizeBytes: 263796, category: 'project', altText: 'DCTC technicians inspecting blue flanged gate valves' },
        { title: 'Outdoor Duct Cladding Team', filename: 'outdoor-duct-cladding.jpg', url: '/assets/dctc/outdoor-duct-cladding.jpg', mimeType: 'image/jpeg', sizeBytes: 171710, category: 'service', altText: 'DCTC crew installing outdoor duct cladding' },
        { title: 'Thermal Insulation & Cladding', filename: 'cladding-insulation.jpg', url: '/assets/dctc/cladding-insulation.jpg', mimeType: 'image/jpeg', sizeBytes: 70949, category: 'service', altText: 'Interior thermal wool insulation and gypsum cladding installation' },
        { title: 'Manpower Supply Formwork Crew', filename: 'manpower-formwork.jpg', url: '/assets/dctc/manpower-formwork.jpg', mimeType: 'image/jpeg', sizeBytes: 138991, category: 'service', altText: 'Skilled construction workers in safety helmets and vests' },
        { title: 'Quality Assurance Drawing Review', filename: 'qa-engineering-team.jpg', url: '/assets/dctc/qa-engineering-team.jpg', mimeType: 'image/jpeg', sizeBytes: 125640, category: 'general', altText: 'Engineers reviewing blueprints for quality assurance' },
        { title: 'High-Elevation Scaffolding Safety', filename: 'scaffolding-safety.jpg', url: '/assets/dctc/scaffolding-safety.jpg', mimeType: 'image/jpeg', sizeBytes: 106954, category: 'general', altText: 'Worker wearing safety harness on scaffolding' },
        { title: 'Project Blueprint Planning', filename: 'project-planning.jpg', url: '/assets/dctc/project-planning.jpg', mimeType: 'image/jpeg', sizeBytes: 65471, category: 'general', altText: 'Architectural and MEP planning session' },
        { title: 'Commercial Twin Tower', filename: 'commercial-tower-1.jpg', url: '/assets/dctc/commercial-tower-1.jpg', mimeType: 'image/jpeg', sizeBytes: 110274, category: 'project', altText: 'High-rise commercial twin tower facade' },
        { title: 'Modern Glass & Stone Tower', filename: 'commercial-tower-2.jpg', url: '/assets/dctc/commercial-tower-2.jpg', mimeType: 'image/jpeg', sizeBytes: 145457, category: 'project', altText: 'Modern commercial building glass facade' },
        { title: 'Rubel Gharami Portrait', filename: 'team-rubel-gharami.jpg', url: '/assets/dctc/team-rubel-gharami.jpg', mimeType: 'image/jpeg', sizeBytes: 17617, category: 'team', altText: 'Rubel Gharami – Managing Director' },
        { title: 'Saifam Taufique Portrait', filename: 'team-saifam-taufique.jpg', url: '/assets/dctc/team-saifam-taufique.jpg', mimeType: 'image/jpeg', sizeBytes: 18145, category: 'team', altText: 'Saifam Taufique – MEP Engineer' },
        { title: 'Siraj Hosen Rony Portrait', filename: 'team-siraj-rony.jpg', url: '/assets/dctc/team-siraj-rony.jpg', mimeType: 'image/jpeg', sizeBytes: 277627, category: 'team', altText: 'Siraj Hosen Rony – PRO & HR Administration Officer' },
        { title: 'Islam Hossen Portrait', filename: 'team-islam-hossen.jpg', url: '/assets/dctc/team-islam-hossen.jpg', mimeType: 'image/jpeg', sizeBytes: 20974, category: 'team', altText: 'Islam Hossen – Supervisor' },
        { title: 'Lightning Electromechanical Logo', filename: 'client-lightning.jpg', url: '/assets/dctc/client-lightning.jpg', mimeType: 'image/jpeg', sizeBytes: 54062, category: 'client', altText: 'Lightning Electromechanical logo' },
        { title: 'ANION Logo', filename: 'client-anion.jpg', url: '/assets/dctc/client-anion.jpg', mimeType: 'image/jpeg', sizeBytes: 94632, category: 'client', altText: 'ANION logo' },
        { title: 'Pro For Fire Fighting Logo', filename: 'client-pro-fire.jpg', url: '/assets/dctc/client-pro-fire.jpg', mimeType: 'image/jpeg', sizeBytes: 11137, category: 'client', altText: 'Pro For Fire Fighting logo' },
        { title: 'TEO Expertise Logo', filename: 'client-teo.jpg', url: '/assets/dctc/client-teo.jpg', mimeType: 'image/jpeg', sizeBytes: 9419, category: 'client', altText: 'TEO Expertise logo' },
      ]);
    }

    return { seeded: true };
  } catch (error) {
    console.error('Database seed failed:', error);
    throw new Error('Failed to initialize default DCTC content.', { cause: error });
  }
}
