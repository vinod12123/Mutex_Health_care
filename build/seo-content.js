/* Search titles and descriptions, and extra question-and-answer sections, by page.
   Titles: up to about 60 characters. Descriptions: about 90 to 165. Every title must be unique (the build checks).
   An empty description keeps the page's own. Only write what the company really does: search engines and AI
   assistants quote these answers. */
'use strict';
const B = ' | Mutex Healthcare';
const META = {
  'index.html': ['Healthcare Staffing & Travel Nurse Jobs' + B, 'Mutex Healthcare Staffing places nurses, therapists and allied health professionals with hospitals, clinics and schools nationwide. One recruiter throughout.'],
  'about.html': ['About Our Healthcare Staffing Agency' + B, 'Mutex Healthcare Staffing, in Frisco, Texas, matches one opening with one right clinician and one accountable recruiter. Learn what we value and how we work.'],
  'employers.html': ['Healthcare Staffing Services' + B, 'Credentialed nurses, therapists and allied health professionals for hospitals, clinics and schools. Request staff and hear back as soon as possible.'],
  'jobs.html': ['Search Healthcare Jobs' + B, ''],
  'job-seekers.html': ['Travel, Per Diem & Permanent Jobs' + B, ''],
  'travel-nursing.html': ['Travel Nursing Jobs & Contracts' + B, ''],
  'allied-therapy.html': ['Travel Allied Health & Therapy Jobs' + B, ''],
  'per-diem.html': ['Per Diem & Local Contract Jobs' + B, 'Per diem shifts and local healthcare contracts close to home, for nurses, therapists and allied health professionals, with the rate on every posting.'],
  'permanent-placement.html': ['Permanent & Direct Hire Healthcare Jobs' + B, ''],
  'federal-schools.html': ['School, Federal & Corrections Work' + B, 'Healthcare contracts in school districts, corrections and public health for clinicians who want predictable schedules and lasting impact.'],
  'healthcare-it.html': ['Healthcare IT Contracts & Careers' + B, 'Healthcare IT contracts on implementations, upgrades and optimization projects for EHR analysts, informatics specialists and trainers.'],
  'specialties.html': ['Healthcare Staffing Specialties' + B, ''],
  'locations.html': ['Travel Nurse & Healthcare Jobs by State' + B, ''],
  'pay-benefits.html': ['Travel Nurse Pay & Benefits Explained' + B, ''],
  'licensure.html': ['Nurse & Therapist Licensure Guide' + B, ''],
  'referral.html': ['Refer a Clinician, Earn a Bonus' + B, ''],
  'apply.html': ['Join Our Clinician Talent Network' + B, ''],
  'workforce-solutions.html': ['Healthcare Workforce Solutions' + B, ''],
  'contract-therapy.html': ['Contract Therapy & Rehab Management' + B, ''],
  'credentialing-compliance.html': ['Healthcare Credentialing Services' + B, ''],
  'rural-critical-access.html': ['Rural & Critical Access Staffing' + B, ''],
  'mutex-match.html': ['Mutex Match: Recruiter-Led Matching' + B, ''],
  'careers.html': ['Recruiter & Staffing Careers' + B, 'Join the team behind the match. Mutex Healthcare Staffing is glad to meet recruiters, credentialing specialists and account managers.'],
  'blog.html': ['Travel Nursing Pay & Licensing Blog' + B, ''],
  'blog-compact-nursing-license.html': ['Compact Nursing License: How It Works' + B, ''],
  'blog-first-travel-assignment.html': ['First Travel Nurse Assignment Checklist' + B, 'A first travel nursing assignment checklist: what to settle before you accept, what goes in your document folder and what to ask on day one.'],
  'blog-reading-a-pay-package.html': ['How to Read a Travel Nurse Pay Package' + B, ''],
  'faqs.html': ['Healthcare Staffing FAQs' + B, 'Answers about healthcare staffing with Mutex: how to apply, how pay is shown, how credentialing works and how facilities request staff.'],
  'contact.html': ['Contact Us & Request Healthcare Staff' + B, 'Request healthcare staff or contact Mutex Healthcare Staffing in Frisco, Texas. Every request and question is answered as soon as possible.'],
  'brand.html': ['Logo and Brand Assets' + B, 'Download or copy the Mutex Healthcare Staffing logo: colour and white versions and the icon, in 4K PNG, JPEG, transparent PNG and SVG.'],
  'privacy.html': ['Privacy Policy' + B, 'How Mutex Healthcare Staffing collects, uses, shares and protects the personal information of clinicians, facilities and website visitors.'],
  'specialty-nursing.html': ['Nursing Jobs: ICU, ER, Med-Surg, L&D' + B, ''],
  'specialty-allied-health.html': ['Allied Health Jobs: Lab, RT, Surgical' + B, ''],
  'specialty-therapy.html': ['PT, OT & SLP Therapy Jobs' + B, ''],
  'specialty-radiology.html': ['Radiology Jobs: CT, MRI, X-Ray' + B, 'CT, MRI, ultrasound, X-ray and cath lab jobs for imaging technologists, with the call schedule and pay terms spelled out.'],
  'specialty-pharmacy.html': ['Pharmacist & Pharmacy Technician Jobs' + B, 'Hospital and health-system jobs for pharmacists and pharmacy technicians, contract or permanent, built around the goals you set.'],
  'specialty-behavioral-health.html': ['Psych Nurse & Behavioral Health Jobs' + B, ''],
  'specialty-federal-schools.html': ['School & Correctional Nurse Jobs' + B, 'School nurse, school SLP, school psychologist and correctional nurse jobs: mission-driven settings with predictable schedules.'],
  'specialty-healthcare-it.html': ['Epic Analyst & Informatics Jobs' + B, 'Healthcare IT jobs for Epic analysts, clinical informatics specialists and EHR trainers on implementation and optimization projects.'],
  'staffing-nursing.html': ['Nurse Staffing Agency for Facilities' + B, ''],
  'staffing-allied-health.html': ['Allied Health Staffing Agency' + B, ''],
  'staffing-therapy.html': ['Therapy Staffing: PT, OT & SLP' + B, ''],
  'staffing-radiology.html': ['Radiology & Imaging Staffing' + B, ''],
  'staffing-pharmacy.html': ['Pharmacy Staffing Agency' + B, ''],
  'staffing-behavioral-health.html': ['Behavioral Health Staffing' + B, ''],
  'staffing-federal-schools.html': ['School & Federal Healthcare Staffing' + B, ''],
  'staffing-healthcare-it.html': ['Healthcare IT Staffing' + B, ''],
};

const FAQ = {
  'pay-benefits.html': [
    ['What is in a travel nurse pay package?', 'Four parts: a taxable hourly rate, any housing and meal stipends, overtime and call terms, and the guaranteed hours. Compare all four, not only the weekly total.'],
    ['Are travel nurse stipends tax-free?', 'It depends on the contract and on your own circumstances, including whether you keep a tax home. Ask a tax professional about your situation.'],
    ['What should I ask before signing a travel contract?', 'Ask for the hourly rate, the weekly gross at your contracted hours, stipend rules, guaranteed hours, the cancellation policy, overtime, holiday and call rates, and what happens if the contract ends early.'],
  ],
  'licensure.html': [
    ['What is a compact nursing license?', 'It is one multistate license issued under the Nurse Licensure Compact. A nurse whose primary state of residence is a member state can use it to practice in the other member states.'],
    ['Can I work in a state outside the compact?', 'Yes, once you are licensed there. You apply to that state’s board for a license by endorsement, usually with license verification, fingerprints, a background check and a fee.'],
    ['How long does a new state license take?', 'It varies by board. Some issue a temporary license in days; others take several weeks or longer, especially around graduation season.'],
  ],
  'workforce-solutions.html': [
    ['What are healthcare workforce solutions?', 'They are ongoing programs for staffing problems that single placements do not solve. Ours are contract therapy, credentialing and compliance, rural and critical access staffing, managed staffing, surge response and internal float pools.'],
    ['When does a program make more sense than one placement?', 'When the same roles reopen every quarter, several agencies work to different standards, credential files live in several places, or a department depends on one or two people.'],
    ['How does a program start?', 'With a working session, then a look at vacancies, spend, time to fill and compliance gaps, and then a written scope with a named program lead.'],
  ],
};
const list = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
/* Questions for a facility staffing page, answered from that specialty's own roles and units */
const staffingFaq = (name, roles, units) => [
  [`Which ${name} roles can Mutex staff?`, `We place these roles: ${list(roles)}.`],
  [`Which ${name} settings or units do you cover?`, `We cover: ${units.join('; ')}. Tell us the unit or service line and we screen for it before you see a profile.`],
  [`How quickly can we review ${name} candidates?`, 'It depends on the role and location, but you can usually expect credentialed candidates to review within days. Every request gets a reply as soon as possible.'],
];
module.exports = { META, FAQ, staffingFaq };
