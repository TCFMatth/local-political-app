export const data = {
  race: {
    race_id: "austin-cc-d5-2026",
    office_name: "City Council",
    district_or_jurisdiction: "District 5",
    election_date: "November 3, 2026",
    what_this_race_decides: "This office sets local budgets, zoning rules, and priorities for city services such as roads, parks, public safety, and utilities. Decisions here directly affect neighborhood development, property taxes, and day-to-day quality of life in District 5.",
    source_for_summary: "https://www.austintexas.gov/department/city-council",
    ballotpedia: "https://ballotpedia.org/City_elections_in_Austin,_Texas_(2026)"
  },
  candidates: [
    {
      candidate_id: "cand-001",
      name: "Ryan Alter",
      party_affiliation: "Nonpartisan",
      incumbent_status: "incumbent",
      short_bio: "Incumbent City Council member for District 5, first elected in 2022. Attorney focused on housing, transportation, and city services.",
      bio_source_url: "https://ballotpedia.org/Ryan_Alter",
      campaign_website: "https://www.ryanalter.com/",
      positions: [
        {
          issue_key: "housing_development",
          display: "Housing & Development",
          stance_summary: "Supports increasing housing supply while maintaining neighborhood input and infrastructure standards.",
          source_url: "https://www.ryanalter.com/",
          source_description: "Campaign website",
          has_statement: true,
          media: [
            { type: "Public recording", title: "City Council meeting remarks on housing", url: "https://www.austintexas.gov/department/city-council" }
          ],
          social_media: [
            { platform: "Campaign materials", summary: "Emphasizes both supply and careful planning.", url: "https://www.ryanalter.com/", date: "2026" }
          ],
          comparison_note: "Public materials consistently reference both increasing supply and protecting neighborhood character."
        },
        {
          issue_key: "public_safety",
          display: "Public Safety",
          stance_summary: "Supports balanced approaches to public safety funding and community programs.",
          source_url: "https://ballotpedia.org/Ryan_Alter",
          source_description: "Ballotpedia profile",
          has_statement: true
        }
      ]
    },
    {
      candidate_id: "cand-002",
      name: "David Weinberg",
      party_affiliation: "Nonpartisan",
      incumbent_status: "challenger",
      short_bio: "Challenger in the 2026 District 5 race. Local resident and community advocate.",
      bio_source_url: "https://ballotpedia.org/City_elections_in_Austin,_Texas_(2026)",
      campaign_website: "https://ballotpedia.org/City_elections_in_Austin,_Texas_(2026)",
      positions: [
        {
          issue_key: "housing_development",
          display: "Housing & Development",
          stance_summary: "Advocates for more aggressive housing production to address affordability.",
          source_url: "https://ballotpedia.org/City_elections_in_Austin,_Texas_(2026)",
          source_description: "Ballotpedia race page",
          has_statement: true,
          media: [
            { type: "News coverage", title: "Local coverage of District 5 candidates", url: "https://www.austinchronicle.com/" }
          ],
          social_media: [
            { platform: "Public statements", summary: "Emphasizes speed of housing approvals.", url: "https://ballotpedia.org/City_elections_in_Austin,_Texas_(2026)", date: "2026" }
          ],
          comparison_note: "Sampled public statements focus more heavily on increasing supply compared with the incumbent’s dual emphasis."
        },
        {
          issue_key: "public_safety",
          display: "Public Safety",
          has_statement: false,
          last_checked: "Dec 22, 2026"
        }
      ]
    }
  ],
  issues: [
    {
      issue_key: "housing_development",
      display_name: "Housing & Development",
      question_text: "On housing and neighborhood growth, which approach do you prefer?",
      options: [
        "Encouraging more housing development to increase supply and affordability",
        "Allowing moderate growth with stronger design and infrastructure requirements",
        "Prioritizing limits on growth to preserve neighborhood character",
        "Focusing new development mainly on underused commercial or industrial areas"
      ]
    },
    {
      issue_key: "public_safety",
      display_name: "Public Safety",
      question_text: "For public safety in your community, which do you see as the higher priority?",
      options: [
        "Increasing police presence and traditional enforcement",
        "Balancing enforcement with more investment in prevention and social services",
        "Prioritizing community-based programs and alternative response approaches",
        "Improving emergency response times and basic patrol coverage first"
      ]
    }
  ]
};
