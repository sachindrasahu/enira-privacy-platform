/* Enira training library: role-based micro-modules for people new to privacy.
   Each module: lessons (short cards) and a quiz. Answer index is zero-based. */
const TRAINING = {
 'T-INDUCT':{name:'DPDP basics for everyone',who:'All staff',mins:15,icon:'🎓',
  lessons:[
   ['What the law protects','The DPDP Act protects digital personal data: anything that identifies a person, from a phone number to a diagnosis. Paper records count once they are scanned or typed in.'],
   ['Who we are under the law','Our organisation is a Data Fiduciary: we decide why and how personal data is used, so we answer for it, including for what our vendors do.'],
   ['The four promises','Tell people what we collect and why (notice). Use it only for that purpose (consent or a legitimate use). Keep it safe (safeguards). Let people see, correct and erase it (rights).'],
   ['What you do differently tomorrow','Never share patient data on personal WhatsApp or email. Open only records you need for your job. Report anything odd to the privacy lead at once: the clock for reporting starts when we know.']],
  quiz:[
   ['A patient\'s scanned discharge summary is…',['Not covered: it started on paper','Covered: it is now digital personal data','Covered only if it has a diagnosis'],1],
   ['Our vendor leaks data we gave them. Who is answerable?',['Only the vendor','Our organisation, as Data Fiduciary','Nobody, it was an accident'],1],
   ['You notice a colleague exporting thousands of records at night. You…',['Ignore it, IT will see','Report it to the privacy lead immediately','Wait until the morning meeting'],1]]},
 'T-FRONT':{name:'Front desk: notice, consent & identity',who:'Registration, reception, call centre',mins:20,icon:'🗂️',
  lessons:[
   ['Show the notice first','Before taking details, show the itemised notice on the tablet or QR code, in the language the person prefers.'],
   ['One switch per purpose','Treatment, insurance, reports on WhatsApp, marketing and research are separate choices. Never tick optional ones for the patient, and never say "it is required" when it is not.'],
   ['Withdrawal is one tap','If someone wants to stop messages or research use, switch it off on the same screen. It reaches every system automatically.'],
   ['Minors and guardians','For anyone under 18, record the parent or guardian who gives consent and how you verified them.']],
  quiz:[
   ['A patient wants treatment but not promotional messages. You…',['Refuse registration','Register them with marketing switched off','Tick marketing, they can unsubscribe later'],1],
   ['A 16-year-old comes in alone for a check-up package. Marketing consent is…',['Fine if they agree','Not taken: no targeted advertising to children','Taken from the receptionist'],1],
   ['A patient asks to stop research use of their data.',['Tell them to email the hospital','Switch it off on the consent screen now','Say it cannot be changed'],1]]},
 'T-CLIN':{name:'Clinicians & nurses: need-to-know access',who:'Doctors, nurses, technicians',mins:15,icon:'🩺',
  lessons:[
   ['Care is never blocked','In an emergency or during treatment, the platform never stops you opening a record. It records access so we can prove it was needed.'],
   ['Need to know','Open only records of patients you are treating. Looking up a colleague, a celebrity or a relative is a breach, and it is logged.'],
   ['Sensitive records','Psychiatry, HIV, reproductive health and adolescent notes carry extra protection. Discuss them only with the care team.'],
   ['Sharing outside','Use the official referral or ABDM route. Never send reports or images from your personal phone.']],
  quiz:[
   ['An unconscious patient arrives with no consent on file. You…',['Wait for family consent','Treat and open the record: emergency is a legitimate use','Use a colleague\'s login'],1],
   ['A famous actor is admitted to another ward. You…',['Take a quick look','Do not open the record: you are not treating them','Ask the nurse to read it to you'],1],
   ['Best way to send an X-ray to a referring doctor:',['WhatsApp from your phone','Official referral portal or ABDM','Personal Gmail'],1]]},
 'T-BILL':{name:'Billing & insurance desk: sharing with TPAs',who:'Billing, insurance desk, MRD',mins:15,icon:'🧾',
  lessons:[
   ['Pre-auth never waits','Cashless pre-authorisation goes out on time even if a consent field is missing. The platform flags the gap; you close it with the patient the same day.'],
   ['Send the minimum','The TPA needs claim fields and the relevant summary, not every lab report and image. Use the pre-auth template.'],
   ['Corrections travel','If a patient corrects their date of birth or policy number, update the HIS. The platform pushes the correction to the TPA.'],
   ['Retention','Billing and medical records are kept for the statutory period, then erased under the retention schedule.']],
  quiz:[
   ['Claims consent is missing at admission for a cashless case. The pre-auth…',['Is held until consent is found','Goes out on time; the gap is flagged for follow-up','Is cancelled'],1],
   ['What should a pre-auth packet contain?',['The full medical record','Only what the TPA needs for the claim','Nothing medical'],1],
   ['A patient corrects their policy number. You…',['Tell them to call the TPA','Update the HIS; the correction is passed on','Ignore it until discharge'],1]]},
 'T-IT':{name:'IT & security: safeguards, logs and breach',who:'IT, security, system admins',mins:25,icon:'🛡️',
  lessons:[
   ['Rule 6 in practice','Encryption, role-based access, access logs, monitoring, backups and logs kept for a year. The platform collects proof for each.'],
   ['Watch for movement','Bulk exports, off-hours access and new destinations trigger alerts. Treat each alert as a possible breach until shown otherwise.'],
   ['The clocks','CERT-In within 6 hours. The Data Protection Board and affected people without delay, with a detailed report within 72 hours. The clocks start when we become aware.'],
   ['Vendors and access','Vendor support access is time-bound and logged. Shared logins are retired. Leavers lose access the same day.']],
  quiz:[
   ['CERT-In must be told about a cyber incident within…',['6 hours','72 hours','30 days'],0],
   ['A detailed breach report to the Data Protection Board is due within…',['6 hours','72 hours','90 days'],1],
   ['Access logs should be kept for at least…',['30 days','One year','Forever'],1]]},
 'T-MGMT':{name:'Leadership: accountability & penalties',who:'Board, CXOs, department heads',mins:20,icon:'🏛️',
  lessons:[
   ['Why now','Full DPDP compliance is due on 13 May 2027. Penalties reach Rs 250 crore per breach of a duty, and are not capped by turnover.'],
   ['What the Board owns','Approving the policy framework, appointing a privacy lead, funding safeguards, and reviewing monthly privacy KPIs.'],
   ['Vendors are your risk','Every processor acts on our behalf. A missing contract is our exposure, not theirs.'],
   ['The upside','Provable consent turns patient data into an asset that research sponsors can lawfully use.']],
  quiz:[
   ['Maximum DPDP penalty per breach of a duty:',['Rs 5 crore','Rs 250 crore','2% of turnover'],1],
   ['Full DPDP compliance is due on…',['13 November 2026','13 May 2027','1 January 2028'],1],
   ['A processor without a contract is a risk to…',['Only the processor','Our organisation','Nobody'],1]]},
 'T-LAB':{name:'Lab & collection staff: sensitive results',who:'Phlebotomists, lab technicians, report desk',mins:15,icon:'🧪',
  lessons:[
   ['Reports go to verified contacts','Send reports only through the official expiring link to the registered number. Never from a personal phone.'],
   ['Sensitive panels','HIV, genetic and other sensitive results need informed consent before release and are never shared with employers.'],
   ['Corporate check-ups','Employers receive a consented fitness summary, not individual test values.'],
   ['Samples and research','Leftover samples are used for research only with consent and ethics approval.']],
  quiz:[
   ['A home-collection customer asks for the report on your WhatsApp.',['Send it from your phone','Use the official report link','Email it from your Gmail'],1],
   ['An employer asks for an employee\'s full blood results.',['Send them','Send only the consented fitness summary','Send them if HR asks politely'],1],
   ['HIV results may be released…',['To anyone in the family','Only with informed consent','To the employer'],1]]},
 'T-PHA':{name:'Pharmacists: prescriptions & privacy',who:'Pharmacists, store staff, delivery desk',mins:15,icon:'💊',
  lessons:[
   ['Prescriptions are health data','A prescription reveals a condition. Store it encrypted and show it only to pharmacists.'],
   ['Delivery sees the address, not the medicine','Labels and partner apps show name, address and phone only.'],
   ['No condition-based marketing without consent','Buying diabetes medicine is not consent to diabetes promotions.'],
   ['H1 register','Keep Schedule H1 entries for the statutory period, then dispose of them securely.']],
  quiz:[
   ['What should the delivery partner see?',['Medicine names','Name, address and phone only','The prescription image'],1],
   ['A customer buys insulin. Can we send them diabetes offers?',['Yes','Only with their marketing consent','Yes, it helps them'],1],
   ['Who may view uploaded prescriptions?',['Any store staff','Pharmacists only','Delivery partners'],1]]},
 'T-CLAIM':{name:'Claims processors & call centre',who:'Claims, medical officers, call centre',mins:15,icon:'📑',
  lessons:[
   ['One insurer\'s data stays with that insurer','Never use one client\'s claim data for another client\'s work.'],
   ['Medical documents are restricted','Only medical officers open clinical documents in a claim file.'],
   ['Verify before you speak','Confirm identity before discussing claim status on a call.'],
   ['No resale','Claim data is never sold or shared for analytics without consent and a lawful basis.']],
  quiz:[
   ['A caller asks about a claim. First you…',['Share the status','Verify their identity','Ask them to email'],1],
   ['Who may open discharge summaries in a claim file?',['Any processor','Medical officers','Sales team'],1],
   ['A reinsurer asks for raw claim data for analytics.',['Send it','Refuse unless there is consent and a lawful basis','Send it masked by hand'],1]]},
 'T-DEV':{name:'Product & engineering: privacy by design',who:'Developers, product managers, data teams',mins:25,icon:'💻',
  lessons:[
   ['SDKs are vendors','Every analytics, ads or crash SDK is a processor. It must never receive health screens or identifiers.'],
   ['Ask permissions just in time','Request camera, location or contacts only when the feature needs them, and say why.'],
   ['No dark patterns','No pre-ticked boxes, no bundled consent, no making withdrawal harder than giving consent.'],
   ['Deletion means everywhere','In-app deletion must reach the backend, analytics, backups and vendors.']],
  quiz:[
   ['An ads SDK logs the screen name "HIV test results". This is…',['Fine','A leak of health data to a processor','Only a problem in the EU'],1],
   ['Consent checkboxes should be…',['Pre-ticked to save time','Unticked, one per purpose','Hidden in terms'],1],
   ['A user deletes their account. We…',['Hide it in the app','Erase it across backend and vendors','Keep it for AI training'],1]]},
 'T-MKT':{name:'Marketing & CRM: consent before contact',who:'Marketing, CRM, partnerships',mins:10,icon:'📣',
  lessons:[
   ['Consent per campaign purpose','Marketing consent is separate and optional. The platform releases only consented contacts.'],
   ['Withdrawal is instant','When someone opts out, they leave every list, including the vendor\'s.'],
   ['Never to children','No targeted advertising or tracking of anyone under 18.'],
   ['Vendors need contracts','A CRM or messaging vendor without a contract cannot receive any data.']],
  quiz:[
   ['You want to run a health-camp campaign. You can contact…',['All patients','Only those with marketing consent','Anyone who visited this year'],1],
   ['A new CRM vendor has no contract yet. You…',['Upload the list anyway','Wait for the contract','Send a sample of 1,000'],1],
   ['Targeted ads to a 15-year-old are…',['Allowed with parent consent','Prohibited','Allowed for health products'],1]]}
};
