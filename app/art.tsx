export function Santa({ face = false }: { face?: boolean }) {
  const head = (
    <g strokeLinejoin="round">
      <path
        d="M5 56Q-3 36 14 27L48 27Q67 43 55 57Q52 72 31 78Q9 72 5 56"
        fill="#c6e5fc"
      />
      <path
        d="M5 51Q-3 38 14 27L48 27Q66 42 55 54Q52 68 31 74Q9 69 5 51"
        fill="#fffaf1"
      />
      <rect x="9" y="22" width="43" height="33" rx="15" fill="#ffb583" />
      <path d="M5 33Q-3 -17 46 9Q57 17 57 32Q36 22 5 33" fill="#ed3940" />
      <path d="M5 33Q5 2 38 6Q15 -5 3 9L-4 25Z" fill="#bf172e" />
      <circle cx="-1" cy="26" r="7" fill="white" />
      <path
        d="M6 30Q30 20 55 30"
        fill="none"
        stroke="white"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M16 36l6 -2M39 34l6 2"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g fill="#3b2332">
        <ellipse cx="20" cy="40" rx="2.2" ry="3" />
        <ellipse cx="42" cy="40" rx="2.2" ry="3" />
        <ellipse cx="31" cy="54" rx="6" ry="6" />
      </g>
      <g fill="#f47765">
        <ellipse cx="15" cy="46" rx="5" ry="3" />
        <ellipse cx="47" cy="46" rx="5" ry="3" />
      </g>
      <path
        d="M31 46Q24 42 19 49Q14 53 9 51Q18 63 31 52Q45 63 53 51Q47 53 43 49Q38 42 31 46"
        fill="white"
      />
      <ellipse fill="#f38262" cx="31" cy="45" rx="6.5" ry="4.6" />
    </g>
  );
  if (face)
    return (
      <svg viewBox="-11 -3 84 84" aria-hidden="true">
        {head}
      </svg>
    );
  return (
    <svg viewBox="0 0 268 130" aria-hidden="true">
      <g fill="none" stroke="#f8c463" strokeWidth="2">
        <path d="M92 64Q172 94 216 55" />
        <path d="M92 65Q170 108 215 57" />
      </g>
      <g stroke="#522337" strokeWidth="2">
        <path
          fill="#a56131"
          d="M13 82Q-1 51 34 39L25 24L50 27L46 38Q82 45 71 85Z"
        />
        <path
          d="M17 68Q14 54 35 45"
          stroke="#e2a350"
          strokeWidth="5"
          fill="none"
        />
        <path fill="#f43539" d="M40 90Q40 47 75 48Q107 60 95 88Z" />
        <path
          d="M79 62L108 65"
          stroke="#eb303a"
          strokeWidth="17"
          strokeLinecap="round"
        />
        <path d="M99 54L98 73" stroke="white" strokeWidth="8" />
        <circle cx="112" cy="62" r="8" fill="#164542" />
      </g>
      <g transform="translate(45 4) scale(.88)">{head}</g>
      <g stroke="#ffcc68" strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M13 116H118Q151 110 135 96Q126 91 123 102M41 101L34 116M101 98L96 115" />
        <path
          fill="#c31a32"
          d="M10 67Q44 64 52 83Q111 93 127 70Q116 106 87 105H44Q20 104 10 67Z"
        />
      </g>
      <path
        fill="#ffd974"
        d="M46 80L49 87L56 88L50 93L51 100L45 96L39 99L40 92L35 87L42 87Z"
      />
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M173 70L156 90L136 89M181 74L175 99L157 107M210 67L230 84L247 74M218 64L243 63L257 71"
          fill="none"
          stroke="#b67245"
          strokeWidth="8"
        />
        <path
          d="M139 89L134 89M158 107L154 109M247 74L250 71M256 70L260 73"
          stroke="#57302c"
          strokeWidth="9"
        />
        <path d="M168 62Q146 66 150 47Q161 59 171 54" fill="white" />
        <path
          d="M168 52Q181 45 201 51Q211 53 215 35L229 38Q230 82 183 79Q151 78 168 52"
          fill="#cc8044"
        />
        <path d="M213 71Q231 65 230 40L223 42Q223 58 201 68" fill="#ffe5b8" />
        <path
          d="M226 33Q207 6 187 13M205 16L204 5M216 21L218 6M234 28Q219 8 230 4"
          fill="none"
          stroke="#965338"
          strokeWidth="5"
        />
        <path d="M223 39Q197 43 201 24Q213 23 223 34" fill="#ce7d47" />
        <path
          d="M215 37Q225 11 246 29L249 38L262 37Q264 53 241 53Q217 56 215 37"
          fill="#d88b4f"
        />
        <ellipse cx="249" cy="45" rx="12" ry="7" fill="#ffe3bc" />
        <circle cx="259" cy="37" r="6.6" fill="#ff3636" />
        <circle cx="257" cy="35" r="2" fill="white" />
        <circle cx="236" cy="35" r="4" fill="#221f2e" />
        <circle cx="237" cy="34" r="1.5" fill="white" />
        <path
          d="M210 46L225 57M190 51L184 78"
          stroke="#c71c34"
          strokeWidth="7"
        />
        <circle cx="227" cy="58" r="5" fill="#ffda62" />
        <path d="M173 58l2 0m5 4h1m0 -7h2" stroke="#ffe1ad" strokeWidth="3" />
      </g>
    </svg>
  );
}
export function Pine() {
  return (
    <svg viewBox="0 0 42 66" aria-hidden="true">
      <ellipse fill="#011731" opacity=".55" cx="20" cy="60" rx="18" ry="4" />
      <path d="M19 48h5v14h-5z" fill="#6f5045" />
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={
            "translate(21 " +
            (55 - 13 * i) +
            ") scale(" +
            (1 - i * 0.18) +
            " 1)"
          }
        >
          <path d="M-20 0L0 -29L20 0Q10 5 0 2Q-8 6 -20 0" fill="#125069" />
          <path
            d="M-20 -3L0 -29L20 -3L10 -5Q5 1 -1 -4Q-9 0 -10 -5Z"
            fill="#95c9e8"
          />
          <path d="M-18 -5L0 -29L9 -11L3 -13L0 -7L-6 -10Z" fill="#e4f6ff" />
        </g>
      ))}
    </svg>
  );
}
export function House({
  n,
  lit,
  taken,
}: {
  n: number;
  lit?: boolean;
  taken?: boolean;
}) {
  const roof = ["#cf454c", "#478aa8", "#408581", "#a34c56"][n % 4],
    wood = ["#93523d", "#885344", "#805047", "#95634a"][n % 4];
  const windows = lit ? "#ffed89" : "#1a3e61";
  return (
    <svg className="cabin" viewBox="0 0 94 84" aria-hidden="true">
      <ellipse cx="46" cy="73" rx="43" ry="9" fill="#03182d" opacity=".5" />
      <ellipse cx="47" cy="70" rx="42" ry="8" fill="#b3dcf8" />
      <ellipse cx="45" cy="69" rx="40" ry="6" fill="#fff" />
      <g transform={n % 3 === 0 ? "translate(94 0) scale(-1 1)" : ""}>
        <path
          fill={wood}
          stroke="#382536"
          strokeWidth="2"
          d="M13 41L38 15L80 37V65L56 72L13 68Z"
        />
        <path fill="#593742" d="M56 41L80 36V65L56 72Z" />
        <path
          stroke="#402333"
          opacity=".4"
          strokeWidth="2"
          d="M14 48L56 51L79 46M14 55L56 58L79 53M14 62L56 65L79 60"
        />
        <path
          d="M6 42L33 9L65 13L88 41L58 47L33 22L12 48Z"
          stroke="#462338"
          strokeLinejoin="round"
          strokeWidth="2"
          fill={roof}
        />
        <path
          d="M7 40L33 9L65 13L87 38L59 42L33 17Z"
          stroke="#abd9f1"
          strokeWidth="6"
          strokeLinejoin="round"
          fill="#bde7ff"
        />
        <path
          d="M6 39L30 8Q33 5 40 7L66 10L86 35Q82 39 76 37Q72 43 66 38Q62 45 58 39L33 15L12 41Q5 47 6 39"
          fill="#fff"
        />
        <path d="M52 22V6H64V19L58 24" fill="#9c483b" />
        <path d="M59 7H64V19L59 23Z" fill="#633748" />
        <rect x="50" y="3" height="6" width="16" rx="3" fill="white" />
        <g fill={windows} stroke="#efc48a" strokeWidth="1.8">
          <path d="M19 46H31V58H19Z M65 48L74 46V57L65 59Z" />
          <circle cx="34" cy="34" r="5" />
        </g>
        <path
          d="M19 52H31M25 46V58M65 54L74 52M69 47V58"
          stroke="#bf8156"
          strokeWidth="1.6"
        />
        <path
          d="M38 70V49Q44 43 50 49V71Z"
          fill={roof}
          stroke="#543241"
          strokeWidth="2"
        />
        <circle cx="47" cy="59" r="1.5" fill="#fbd45c" />
        <path
          d="M14 68L53 72L79 66M17 60H32"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {lit &&
          [0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={59 + i * 6} cy={46 - i} r="2" fill="#ffea73" />
          ))}
      </g>
      {taken && (
        <g>
          <rect x="57" y="50" width="29" height="23" fill="#ea3647" rx="3" />
          <path
            d="M71 49V73M56 56H87M71 51Q50 37 65 38Q71 38 71 51Q75 32 82 40Q89 45 71 51"
            fill="none"
            stroke="#ffda61"
            strokeWidth="4"
          />
        </g>
      )}
    </svg>
  );
}
