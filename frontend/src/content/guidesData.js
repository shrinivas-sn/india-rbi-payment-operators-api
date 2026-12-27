export const GUIDES = [
  {
    id: 'check-payment-aggregator-authorised-by-rbi',
    title: 'How do I check if a payment aggregator is authorised by RBI?',
    shortTitle: 'Check if a payment aggregator is RBI authorised',
    summary: 'Search by the legal company name, read the status and the systems, then look at the applications list as well.',
    date: '2026-12-27',
    modified: '2026-12-27',
    sections: [
      {
        heading: 'Search by company name, not brand',
        body: 'RBI lists legal names. Billdesk is under IndiaIdeas.com Limited, and Zaakpay is under Zaak ePayment Services Private Limited. The brand often appears only inside the systems text, which the search does not read.',
      },
      {
        heading: 'Read the status and each system',
        body: 'A row with the status authorised lists what the company may run. For aggregators that is online, physical or cross-border, so check the one you need. Razorpay has two companies on the list: Razorpay Technologies for prepaid instruments and Razorpay Payments for aggregation.',
      },
      {
        heading: 'If nothing is found',
        body: 'An empty result is not proof that a company is unauthorised. Banks need no aggregator authorisation, UPI apps are on a separate NPCI list, and this copy has a date. Look at also_in_other_list, then confirm on RBI\'s website. Being listed does not prove that a company is safe either.',
      },
    ],
    sample: '/v1/operators?q=razorpay',
  },
  {
    id: 'in-principle-approval-payment-aggregator-meaning',
    title: 'What does in-principle approval mean for a payment aggregator?',
    shortTitle: 'In-principle approval for payment aggregators',
    summary: 'It is a stage of the application, not an authorisation. RBI says a new aggregator cannot start until it is authorised.',
    date: '2026-12-27',
    modified: '2026-12-27',
    sections: [
      {
        heading: 'What RBI says',
        body: 'RBI\'s note on the applications page says that in-principle authorisation "shall not be construed as authorisation" unless the entity is granted authorisation under section 7 of the Payment and Settlement Systems Act, 2007.',
      },
      {
        heading: 'Existing and new applicants differ',
        body: 'The same note says that existing aggregators that applied in time can continue business unless RBI advises otherwise, while new ones cannot commence operations until they are authorised. The table field shows which group a row is in: A, D and G are existing aggregators that can operate, and B and E are new ones that cannot. /v1/meta gives the heading of each table.',
      },
      {
        heading: 'Returned, refused and withdrawn',
        body: 'The status follows RBI\'s remark. A name with Ω was withdrawn by the applicant, although RBI\'s remark for it says returned. A company can appear more than once, for example with an earlier application returned and a later one approved in principle.',
      },
    ],
    sample: '/v1/applications?status=in_principle',
  },
  {
    id: 'rbi-revoked-cancelled-payment-companies-list',
    title: 'Which payment companies lost or gave up their RBI authorisation?',
    shortTitle: 'Revoked and cancelled RBI payment companies',
    summary: 'RBI keeps five separate tables: revoked, ceased, surrendered, cancelled and under process of cancellation.',
    date: '2026-12-27',
    modified: '2026-12-27',
    sections: [
      {
        heading: 'The five statuses',
        body: 'Revoked means RBI used its powers under the Payment and Settlement Systems Act, 2007. Ceased means the payment system stopped operating. Surrendered means the company gave the certificate up. Cancelled means it was cancelled as per regulatory requirement. Cancellation in process means RBI has not finished.',
      },
      {
        heading: 'Cancelled is not always bad news',
        body: 'Read the remarks. One97 Communications is listed as cancelled because it transferred its Paytm wallet business to Paytm Payments Bank. Bajaj Finance surrendered its first authorisation, applied again and was authorised for prepaid instruments on 4 May 2021, so it has two rows.',
      },
      {
        heading: 'Do not filter by type here',
        body: 'RBI groups only the authorised companies by system. A search with type leaves the other rows out and says how many in left_out. Use status instead.',
      },
    ],
    sample: '/v1/operators?status=revoked',
  },
];
