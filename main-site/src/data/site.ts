export const SITE_TITLE = '2064 | The Panther Project';

export const MISSION_STATEMENT =
  'Pomperaug High School’s FIRST Robotics Competition team in Southbury & Middlebury, CT — competing since 2007.';

export const TEAM_PHILOSOPHY =
  'We don’t use kids to build robots — we use robots to build kids.';

export const GOOGLE_CALENDAR_EMBED_URL =
  'https://calendar.google.com/calendar/embed?src=c_a246400a88a21fe4e3b65cc96f43ae4020788d8410fe2a1c572ab632d872a20a%40group.calendar.google.com&ctz=America%2FNew_York';

export const HACK_CLUB_DONATION_URL =
  'https://hcb.hackclub.com/donations/start/the-panther-project';

export const SUMMER_CAMP_SIGNUP_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSfiyNGWaMS4lSMUwHNTbGs5DZIo2ijGzyMe01h0hKUNEKrATA/viewform';

export const SPONSOR_CONTACT_EMAIL = 'info@2064.team';

export const GITHUB_ORG_URL = 'https://github.com/FRC-2064';
export const INSTAGRAM_URL = 'https://www.instagram.com/frc2064/';
export const DISCORD_INVITE_URL = 'https://discord.com/invite/svfrdGXrEe';

export const DOCS_PRODUCTION_URL = 'https://docs.2064.team/';
export const DOCS_DEVELOPMENT_URL = 'http://localhost:4322/';

export const getDocsUrl = (isDev: boolean) =>
  isDev ? DOCS_DEVELOPMENT_URL : DOCS_PRODUCTION_URL;

export interface SponsorItem {
  name: string;
  logo: string;
}

export const sponsors: SponsorItem[] = [
  { name: 'Ace', logo: '/SponsorLogos/Ace.png' },
  { name: 'BAE Systems', logo: '/SponsorLogos/BAESystems.png' },
  { name: 'Boeing', logo: '/SponsorLogos/Boeing.png' },
  { name: 'Connecticut Manufacturing', logo: '/SponsorLogos/CTMFG.png' },
  { name: 'D&V', logo: '/SponsorLogos/D&V.png' },
  { name: 'RTX', logo: '/SponsorLogos/RTX.png' },
  { name: 'FRC Tees', logo: '/SponsorLogos/frctees.png' },
  { name: 'MannKind', logo: '/SponsorLogos/mannkind.png' },
  { name: 'Sperry', logo: '/SponsorLogos/sperry.png' },
  { name: 'Haas Foundation', logo: '/SponsorLogos/haas.png' }
];

export interface TeamPillar {
  title: string;
  description: string;
}

export const teamPillars: TeamPillar[] = [
  {
    title: 'Build & Design',
    description:
      'Students model full competition robots in Onshape, prototype mechanisms iteratively, and fabricate custom aluminum and polycarbonate parts in our shop — integrating COTS components like SDS swerve modules alongside custom bearing stacks, intakes, and turrets.'
  },
  {
    title: 'Software & Controls',
    description:
      'We write open-source Java WPILib command-based code featuring PhotonVision and Limelight targeting, closed-loop PID turret tracking, interpolating shot tables, and autonomous path planning.'
  },
  {
    title: 'Business & Community',
    description:
      'With zero school district funding and $30,000+ in annual season costs, students lead sponsorships, grants, and Region 15 outreach — including our Summer Robotics Camp and middle school workshops at Memorial and Rochambeau.'
  }
];

export interface SponsorTier {
  level: string;
  range: string;
  featured?: boolean;
  perks: string[];
}

export const sponsorTiers: SponsorTier[] = [
  {
    level: 'Platinum',
    range: '$2,500+',
    featured: true,
    perks: [
      'Featured logo placement on our competition robot & pit display',
      'Large logo on team jerseys and competition banners',
      'Homepage marquee spotlight and social media recognition',
      'Invitation to our pre-season robot reveal & demo night'
    ]
  },
  {
    level: 'Gold',
    range: '$1,000+',
    perks: [
      'Logo on the competition robot and team jerseys',
      'Homepage sponsor marquee and sponsors page recognition',
      'End-of-season impact recap and competition updates'
    ]
  },
  {
    level: 'Silver',
    range: '$500+',
    perks: [
      'Logo featured on pit banners and team apparel',
      'Sponsors page logo and homepage marquee placement',
      'Thank-you recognition across team social channels'
    ]
  },
  {
    level: 'Bronze',
    range: '$250+',
    perks: [
      'Name and logo recognition on 2064.team/sponsors',
      'Team thank-you shoutout on social media'
    ]
  }
];
