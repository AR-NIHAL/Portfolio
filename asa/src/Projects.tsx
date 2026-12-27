import { ArrowUpRight } from 'lucide-react'
import './projects.css'

function ExamPreview() {
  return (
    <svg
      className="proj-art proj-exam"
      role="img"
      aria-label="Concept preview of the Online Exam Evaluator dashboard with sample assessments"
      viewBox="0 0 640 350"
    >
      <defs>
        <linearGradient id="proj-sand" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#291e17" />
          <stop offset=".5" stopColor="#9c572c" />
          <stop offset="1" stopColor="#231914" />
        </linearGradient>
        <linearGradient id="proj-copper" x1="0" y1="0" x2="1" y2=".55">
          <stop stopColor="#ffcb83" />
          <stop offset="1" stopColor="#f69546" />
        </linearGradient>
        <pattern id="proj-wire" patternUnits="userSpaceOnUse" width="32" height="32">
          <path d="M32 0H0V32" stroke="#ffdeab" strokeOpacity=".17" fill="none" />
        </pattern>
      </defs>
      <rect width="640" height="350" fill="url(#proj-sand)" />
      <g fill="none" stroke="#ffc996" transform="skewX(-32)">
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M${i * 50} 0V350`} strokeWidth="25" opacity=".06" />
        ))}
        <path d="M0 0H910V350H0Z" fill="url(#proj-wire)" />
        <path d="M100 0V350M200 0V350M650 0V350M750 0V350" opacity=".32" />
      </g>
      <g className="proj-device">
        <g transform="translate(65 48) rotate(-4 255 145)">
          <rect width="510" height="340" rx="15" fill="#14181e" stroke="#e1c4a4" strokeWidth="1.5" />
          <path d="M124 1V340M124 45H509" stroke="#2c3036" />
          <g transform="translate(16 14)" fill="none" stroke="#ffad5d" strokeWidth="2.6" strokeLinejoin="round">
            <path d="M0 6 10 1 20 6 10 11Z" fill="#ffad5d" />
            <path d="m0 11 10 5 10-5m-20 5 10 5 10-5" />
          </g>
          <text x="43" y="31" fill="white" fontSize="14.5" fontWeight="700">Evaluator</text>
          <rect x="8" y="67" width="108" height="31" rx="6" fill="#ffab53" opacity=".14" />
          <g fontSize="11.5" fontWeight="500" fill="#9ea6b3">
            <text x="37" y="87" fill="#ffb768">Assessments</text>
            <text x="37" y="120">Users</text>
            <text x="37" y="153">Evaluations</text>
          </g>
          <g fill="none" strokeWidth="1.4" strokeLinecap="round" stroke="#a3abb8">
            <path d="M17 76h11v13H17zM20 80h5m-5 4h3" stroke="#ffb768" />
            <circle cx="22.5" cy="113" r="3" />
            <path d="M17 122c0-7 11-7 11 0m-10 32v-6m5 6v-12m5 12v-9" />
          </g>
          <circle cx="480" cy="22.5" r="12.5" fill="#ffba72" />
          <text x="480" y="26.5" textAnchor="middle" fontSize="11" fontWeight="700" fill="#301a10">N</text>
          <text x="144" y="27" fill="#b7bdc4" fontSize="11.5">Instructor workspace</text>
          <text x="144" y="83" fill="#fbfbfb" fontWeight="650" fontSize="23">Assessments</text>
          <g transform="translate(144 101)">
            <rect width="346" height="85" rx="9" fill="url(#proj-copper)" />
            <text x="17" y="37" fill="#351d09" fontWeight="700" fontSize="18">Midterm exam</text>
            <text x="17" y="59" fill="#532c12" fontSize="12">Data structures · 60 min</text>
            <g transform="translate(272 42)" stroke="#5b3517" strokeWidth="1.5" strokeLinejoin="round">
              {[12, 0, -12].map((y, i) => (
                <path
                  key={y}
                  transform={`translate(0 ${y})`}
                  d="M-42 0 0-19 42 0 0 19Z"
                  fill={['#995127', '#ef8f3c', '#fff1d7'][i]}
                />
              ))}
              <path d="m-9-12 7 4 13-7" strokeWidth="3" fill="none" />
            </g>
          </g>
          <text x="144" y="217" fontSize="13" fontWeight="600" fill="white">Recent assessments</text>
          {['Database systems', 'Algorithms', 'Computer networks'].map((name, i) => (
            <g key={name} transform={`translate(144 ${232 + i * 36})`}>
              <path d="M0 0H345" stroke="#30343b" />
              <path d="M3 11h11v13H3zM6 15h5m-5 4h3" stroke="#eba45c" fill="none" />
              <text x="25" y="22" fill="#d7dce1" fontSize="12">{name}</text>
              <circle cx="274" cy="18" r="3" fill={i === 0 ? '#77ddd6' : '#838a94'} />
              <text x="284" y="22" fontSize="11" fill="#c9cdd4">{i === 0 ? 'Active' : 'Closed'}</text>
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
}

function BmiPreview() {
  return (
    <svg
      className="proj-art proj-bmi"
      role="img"
      aria-label="Concept preview of BMI Buzz showing an example BMI calculation on an Android phone"
      viewBox="0 0 640 350"
    >
      <defs>
        <linearGradient id="proj-sea" x1=".15" y1="1" x2=".9" y2="0">
          <stop stopColor="#092028" />
          <stop offset=".52" stopColor="#226678" />
          <stop offset="1" stopColor="#0b252d" />
        </linearGradient>
        <linearGradient id="proj-rim" x1="0" y1="0" x2=".95" y2="1">
          <stop stopColor="#cdebf3" />
          <stop offset=".24" stopColor="#52707b" />
          <stop offset=".39" stopColor="#e9f9ff" />
          <stop offset=".6" stopColor="#344a56" />
          <stop offset=".87" stopColor="#99d6e6" />
        </linearGradient>
        <linearGradient id="proj-glass" x1="0" y1="0" x2="0" y2=".6">
          <stop stopColor="#143442" />
          <stop offset="1" stopColor="#08171e" />
        </linearGradient>
      </defs>
      <rect width="640" height="350" fill="url(#proj-sea)" />
      <g transform="rotate(-28 320 175)" stroke="#89edff" fill="none">
        {Array.from({ length: 17 }, (_, i) => (
          <rect key={i} x={172 - 17 * i} y={87 - 12 * i} width={296 + 34 * i} height={176 + 24 * i} rx={84 + i * 12} opacity={i % 5 === 1 ? '.36' : '.16'} />
        ))}
        <path d="M-42 175H690M320 -170V500" strokeDasharray="7 7" opacity=".35" />
      </g>
      <g className="proj-device">
        <g transform="translate(195 31) rotate(12 125 190)">
          <path d="M252 89v56m0 22v33" stroke="#6b8591" strokeWidth="5" strokeLinecap="round" />
          <rect x="-6" y="3" width="256" height="505" rx="35" fill="#253c46" stroke="#669ca8" />
          <rect width="250" height="505" rx="34" stroke="url(#proj-rim)" strokeWidth="3" fill="#02080a" />
          <rect x="7" y="7" width="236" height="491" rx="28" fill="url(#proj-glass)" />
          <circle cx="125" cy="21" r="6" fill="#030a0d" />
          <circle cx="125" cy="21" r="2.5" fill="#102023" />
          <g fill="#eaf8f8">
            <text x="27" y="26" fontSize="10">9:41</text>
            <path d="M191 25h10v-8z" />
            <rect x="205" y="18" width="14" height="7" rx="2" />
            <text x="125" y="62" fontSize="18" fontWeight="700" textAnchor="middle">BMI Buzz</text>
            <path d="M30 49h14m-14 5h10m-10 5h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <g transform="translate(125 181)" textAnchor="middle">
            <path d="M-69 36a78 78 0 1 1 138 0" fill="none" stroke="#25434d" strokeWidth="10" strokeLinecap="round" />
            <path d="M-69 36A78 78 0 0 1 21-75" fill="none" stroke="#59e4ed" strokeWidth="10" strokeLinecap="round" />
            <circle cx="21" cy="-75" r="8" fill="#f7ffff" stroke="#35aeb8" strokeWidth="3" />
            <text y="-31" fontSize="12.5" fill="#abc1ca">Your BMI</text>
            <text y="14" fontSize="44" fontWeight="650" letterSpacing="-2" fill="#f5ffff">22.2</text>
            <text y="39" fontSize="14" fontWeight="600" fill="#59e4ed">Normal</text>
          </g>
          {['Height', 'Weight'].map((name, i) => (
            <g key={name} transform={`translate(${24 + i * 106} 254)`}>
              <rect width="96" height="74" rx="13" fill="#19303a" />
              <text x="13" y="24" fill="#b3c6cd" fontSize="12">{name}</text>
              <text x="13" y="54" fill="white" fontSize="21" fontWeight="600">{i === 0 ? '175 cm' : '68 kg'}</text>
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
}

const projects = [
  {
    title: 'Online Exam Evaluator',
    description: 'A web app for managing users, assessments and evaluations with role-based access.',
    technologies: ['PHP', 'MySQL', 'JavaScript', 'HTML', 'CSS'],
    url: 'https://github.com/AR-NIHAL/Online-Exam-Evaluator',
    Preview: ExamPreview,
  },
  {
    title: 'BMI Buzz',
    description: 'An Android app that calculates body mass index from height and weight and displays the result with its category.',
    technologies: ['Kotlin', 'Jetpack Compose'],
    url: 'https://github.com/AR-NIHAL/BmiCalculator',
    Preview: BmiPreview,
  },
]

export default function Projects() {
  return (
    <div className="proj-grid">
      {projects.map(({ title, description, technologies, url, Preview }) => (
        <article key={title} className="proj-item">
          <Preview />
          <div className="proj-copy">
            <div className="proj-line">
              <h3>{title}</h3>
              <a className="proj-link" href={url} target="_blank" rel="noopener noreferrer" aria-label={`View ${title} on GitHub in a new tab`}>
                GitHub <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
            <p>{description}</p>
            <ul className="proj-tech" aria-label="Technologies">
              {technologies.map(technology => <li key={technology}>{technology}</li>)}
            </ul>
          </div>
        </article>
      ))}
    </div>
  )
}
