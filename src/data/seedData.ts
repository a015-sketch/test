import { LectureNote, QuizQuestion, QuizStats, WrongAnswerItem } from '../types/study';

export const SEED_NOTES: LectureNote[] = [
  {
    id: 'note-ds-01',
    title: '시간 복잡도와 점근적 표기법',
    subject: '자료구조와 알고리즘',
    category: '전공기초',
    week: 1,
    summaryLines: [
      '입력 크기 N이 커질 때 연산 횟수의 증가율을 점근적 표기법으로 분석한다.',
      '최악의 실행 시간을 보장하는 [[빅오(Big-O)]] 표기법이 알고리즘 비교의 표준이다.',
      '상수 계수와 낮은 차수의 항은 무시하고 [[최고차항]]만 남긴다.',
    ],
    content: `알고리즘의 효율성은 하드웨어 사양이나 실행 환경에 의존하지 않는 [[점근적 분석]]을 통해 측정한다. 입력 크기 n이 무한히 커질 때 연산 횟수가 어떻게 증가하는지 파악하는 것이 핵심이다.

1. 주요 점근적 표기법
- [[빅오(Big-O) 표기법]]: 실행 시간의 상한(Upper Bound)을 나타내며 최악의 경우(Worst Case)에도 이 성능을 넘지 않음을 보장한다.
- [[빅오메가(Big-Ω)]]: 실행 시간의 하한(Lower Bound)을 의미한다.
- [[빅세타(Big-Θ)]]: 상한과 하한이 일치할 때 사용하는 가장 엄밀한 표기다.

2. 자주 등장하는 시간 복잡도 비교
- O(1) < O(log n) < O(n) < [[O(n log n)]] < O(n²) < O(2ⁿ)
- 정렬 알고리즘 중 병합 정렬과 퀵 정렬의 평균 시간 복잡도는 [[O(n log n)]]이다.
- 해시 테이블의 평균 탐색 시간은 [[O(1)]]이지만 충돌이 극심하면 O(n)까지 저하될 수 있다.`,
    createdAt: '2026-10-02T09:30:00.000Z',
    updatedAt: '2026-10-02T09:30:00.000Z',
  },
  {
    id: 'note-os-03',
    title: '프로세스 스케줄링과 문맥 교환',
    subject: '운영체제',
    category: '전공심화',
    week: 3,
    summaryLines: [
      'CPU 사용률을 극대화하기 위해 준비 큐의 프로세스 중 하나를 선택해 CPU를 할당한다.',
      'CPU 제어권을 다른 프로세스로 넘길 때 [[PCB(프로세스 제어 블록)]]에 상태를 저장한다.',
      '[[문맥 교환(Context Switch)]]은 순수 오버헤드이므로 빈도를 적절히 제어해야 한다.',
    ],
    content: `다중 프로그래밍 환경에서는 여러 프로세스가 메모리에 적재되어 CPU 자원을 경쟁한다. 운영체제의 [[단기 스케줄러]]는 준비 큐(Ready Queue)에 있는 프로세스 중 다음에 실행할 대상을 결정한다.

1. [[문맥 교환(Context Switch)]] 메커니즘
현재 실행 중인 프로세스의 레지스터, 프로그램 카운터(PC), 메모리 맵 등의 상태 정보를 [[PCB]]에 저장하고, 새로 선택된 프로세스의 PCB 정보를 CPU 레지스터로 복원한다. 이 과정 동안 CPU는 유용한 작업을 수행하지 못하므로 오버헤드가 발생한다.

2. 주요 스케줄링 알고리즘
- [[FCFS(선입선출)]]: 비선점형 방식으로, 긴 작업이 먼저 도착하면 뒤의 짧은 작업이 오래 기다리는 [[호위 효과(Convoy Effect)]]가 발생한다.
- [[SJF(최단 작업 우선)]]: 평균 대기 시간을 최소화하지만 실행 시간을 미리 알기 어렵다.
- [[라운드 로빈(Round Robin)]]: 동일한 [[타임 퀀텀(Time Quantum)]]을 부여하는 선점형 스케줄링으로, 시분할 시스템에 적합하다.`,
    createdAt: '2026-10-16T11:20:00.000Z',
    updatedAt: '2026-10-16T11:20:00.000Z',
  },
  {
    id: 'note-db-04',
    title: '트랜잭션과 ACID 속성 및 격리 수준',
    subject: '데이터베이스 시스템',
    category: '전공심화',
    week: 4,
    summaryLines: [
      '트랜잭션은 데이터베이스의 상태를 변화시키는 하나의 논리적 작업 단위이다.',
      '데이터 무결성을 위해 [[원자성]], 일관성, [[격리성]], 지속성(ACID)을 보장해야 한다.',
      '격리 수준이 낮아지면 [[Dirty Read]], Non-Repeatable Read, Phantom Read가 발생할 수 있다.',
    ],
    content: `동시 다발적인 요청이 들어오는 데이터베이스 환경에서 데이터의 정합성을 유지하려면 [[트랜잭션(Transaction)]] 단위로 연산을 묶어 제어해야 한다.

1. ACID 4대 속성
- [[원자성(Atomicity)]]: 트랜잭션 연산은 전부 반영되거나(Commit), 전혀 반영되지 않아야 한다(Rollback). All-or-Nothing 원칙.
- [[일관성(Consistency)]]: 트랜잭션 완료 후에도 데이터베이스의 무결성 제약조건을 만족해야 한다.
- [[격리성(Isolation)]]: 동시에 실행되는 트랜잭션들이 서로 간섭하지 않도록 보장한다.
- [[지속성(Durability)]]: 성공적으로 커밋된 결과는 시스템 장애가 발생해도 영구 보존된다.

2. 트랜잭션 격리 수준 (ANSI SQL)
- Read Uncommitted: 커밋되지 않은 데이터를 읽는 [[Dirty Read]] 발생 가능
- Read Committed: 커밋된 데이터만 읽으나, 한 트랜잭션 내 같은 조회 결과가 달라지는 [[Non-Repeatable Read]] 발생 가능
- Repeatable Read: MySQL InnoDB의 기본 격리 수준으로 MVCC를 통해 일관된 스냅샷 제공
- [[Serializable]]: 가장 엄격한 격리 수준으로 동시성 성능은 가장 낮다.`,
    createdAt: '2026-10-24T14:00:00.000Z',
    updatedAt: '2026-10-24T14:00:00.000Z',
  },
  {
    id: 'note-econ-02',
    title: '국내총생산(GDP)과 승수 효과',
    subject: '거시경제학 원론',
    category: '교양',
    week: 2,
    summaryLines: [
      'GDP는 일정 기간 동안 한 국가 영토 내에서 생산된 모든 최종 재화와 서비스의 시장 가치다.',
      '중간재의 가치는 [[이중 계산]]을 피하기 위해 GDP 산정에서 제외한다.',
      '독립 지출이 증가할 때 국민소득이 그보다 큰 폭으로 증가하는 현상을 [[승수 효과]]라고 한다.',
    ],
    content: `거시경제학에서 한 나라의 경제 규모와 성장 속도를 측정하는 가장 대표적인 지표는 [[국내총생산(GDP)]]이다.

1. GDP 측정의 핵심 원칙
- 반드시 해당 기간에 새롭게 생산된 [[최종 생산물]]만 포함한다. 중고품 거래나 단순 자산 이전은 제외된다.
- 영토 기준이므로 한국 내 외국인 기업이 생산한 부가가치는 한국 GDP에 포함된다. 반면 [[GNP(국민총생산)]]는 국적 기준이다.
- 지출 측면의 항등식: Y = C(소비) + I(투자) + [[G(정부지출)]] + NX(순수출)

2. 케인즈의 [[승수 효과(Multiplier Effect)]]
한계소비성향(MPC)이 0.8일 때, 정부가 100억 원을 지출하면 가계의 연쇄적인 소비 증가를 통해 최종 국민소득은 1 / (1 - MPC) = [[5배]]인 500억 원만큼 증가하게 된다. 다만 실제 경제에서는 조세 누출과 수입 증가로 승수 크기가 다소 줄어든다.`,
    createdAt: '2026-10-09T10:15:00.000Z',
    updatedAt: '2026-10-09T10:15:00.000Z',
  },
  {
    id: 'note-psy-05',
    title: '기억의 3단계 모델과 망각 곡선',
    subject: '인지심리학 입문',
    category: '교양',
    week: 5,
    summaryLines: [
      '정보는 [[감각기억]] → 작업기억(단기기억) → 장기기억 단계를 거쳐 저장된다.',
      '작업기억의 용량은 평균 [[7±2 청크(Chunk)]] 정도로 제한되어 있다.',
      '에빙하우스의 망각 곡선을 극복하려면 [[분산 학습]]과 인출 연습이 효과적이다.',
    ],
    content: `애트킨슨과 시프린의 중다기억 모델에 따르면 인간의 기억 체계는 세 가지 저장소로 구분된다.

1. 기억의 처리 단계
- [[감각기억(Sensory Memory)]]: 시각(영상기억)과 청각(잔향기억) 자극을 수 초 이내로 아주 짧게 유지한다. 주의를 기울인 정보만 다음 단계로 넘어간다.
- [[작업기억(Working Memory)]]: 정보를 일시적으로 유지하며 조작하는 공간이다. 조지 밀러는 단기기억의 용량을 [[청킹(Chunking)]]을 통해 확장할 수 있음을 밝혔다.
- [[장기기억(Long-Term Memory)]]: 용량과 유지 기간이 사실상 무제한이며, 외현기억(서술기억)과 암묵기억(절차기억)으로 나뉜다.

2. 효율적인 장기기억 인출 전략
[[에빙하우스의 망각 곡선]]에 따르면 학습 직후 1시간 내에 급격한 망각이 일어난다. 단순히 밑줄을 치며 재독하는 것보다 스스로 정답을 떠올리는 [[인출 연습(Retrieval Practice)]]과 일정 간격을 두고 복습하는 [[분산 학습(Spaced Repetition)]]이 장기 파지에 훨씬 유리하다.`,
    createdAt: '2026-11-03T16:40:00.000Z',
    updatedAt: '2026-11-03T16:40:00.000Z',
  },
  {
    id: 'note-net-06',
    title: 'TCP 3-Way Handshake와 흐름 제어',
    subject: '컴퓨터 네트워크',
    category: '전공기초',
    week: 6,
    summaryLines: [
      'TCP는 연결 지향형 프로토콜로 신뢰성 있는 바이트 스트림 전송을 보장한다.',
      '연결 수립 시 클라이언트와 서버는 [[SYN]], SYN-ACK, [[ACK]] 패킷을 주고받는다.',
      '수신자의 처리 속도에 맞춰 송신량을 조절하는 기법을 [[흐름 제어(Flow Control)]]라 한다.',
    ],
    content: `전송 계층의 대표 프로토콜인 [[TCP]]는 비신뢰적인 IP 네트워크 위에서 패킷 손실, 중복, 순서 뒤바뀜 없이 데이터를 전달한다.

1. [[3-Way Handshake]] 연결 수립 과정
1단계: 클라이언트가 서버에 연결 요청을 위해 [[SYN]] 플래그와 초기 순서 번호(ISN)를 전송한다.
2단계: 서버는 요청 수락 의미로 [[SYN-ACK]] 플래그를 응답하며 자신의 초기 순서 번호도 함께 보낸다.
3단계: 클라이언트가 확인 응답 [[ACK]]를 전송하면 양방향 통신 준비(ESTABLISHED)가 완료된다.

2. 신뢰성 제어 기법
- [[흐름 제어(Flow Control)]]: 수신 측 버퍼가 넘치지 않도록 슬라이딩 윈도우(Sliding Window) 크기를 조절한다.
- [[혼잡 제어(Congestion Control)]]: 네트워크 전체의 혼잡을 방지하기 위해 Slow Start와 Congestion Avoidance 알고리즘으로 송신 속도를 조절한다.
- 반면 [[UDP]]는 비연결형 프로토콜로 오버헤드가 작아 실시간 스트리밍이나 DNS 질의에 사용된다.`,
    createdAt: '2026-11-12T13:10:00.000Z',
    updatedAt: '2026-11-12T13:10:00.000Z',
  },
  {
    id: 'note-edu-07',
    title: '비고츠키의 근접발달영역(ZPD)과 비계 설정',
    subject: '교육심리학',
    category: '교직',
    week: 7,
    summaryLines: [
      '아동이 혼자 해결할 수 있는 수준과 타인의 도움으로 해결 가능한 수준 사이의 간격을 [[근접발달영역(ZPD)]]이라 한다.',
      '교사가 학습자의 수준에 맞게 점진적으로 지원을 조절하는 교수 전략을 [[비계 설정(Scaffolding)]]이라 한다.',
      '언어는 사회적 상호작용에서 내면화되어 [[내적 언어]]와 자기조절 사고의 도구가 된다.',
    ],
    content: `러시아의 발달심리학자 레프 비고츠키(Vygotsky)는 인지 발달이 개인 내부가 아니라 [[사회적 상호작용]]과 문화적 도구를 통해 이루어진다고 보았다.

1. [[근접발달영역(ZPD, Zone of Proximal Development)]]
학습자가 독립적으로 문제를 해결할 수 있는 실제적 발달 수준과, 교사나 유능한 또래의 안내를 받아 해결할 수 있는 잠재적 발달 수준 사이의 영역을 의미한다. 효과적인 수업은 학습자의 현재 수준에 머무르지 않고 바로 이 ZPD 안에서 이루어져야 한다.

2. [[비계 설정(Scaffolding)]]의 핵심 원리
건축 현장의 발판처럼, 학습 초기에는 구체적인 시범·단서 제공·질문 등 높은 수준의 도움을 주다가 학습자의 역량이 자라면 점차 지원을 줄여(Fading) 스스로 과제를 수행하도록 돕는다.

3. 피아제와의 비교 포인트
- 피아제: 발달이 학습에 선행하며, 혼잣말을 [[자기중심적 언어]]로 보았다.
- 비고츠키: [[학습이 발달을 주도]]하며, 혼잣말(사적 언어)을 사고를 조절하는 과도기적 도구로 보았다.`,
    createdAt: '2026-11-18T10:30:00.000Z',
    updatedAt: '2026-11-18T10:30:00.000Z',
  },
];

export const SEED_QUIZZES: QuizQuestion[] = [
  {
    id: 'quiz-ds-01',
    subject: '자료구조와 알고리즘',
    category: '전공기초',
    type: 'multiple',
    question: '병합 정렬(Merge Sort)의 최악의 경우 시간 복잡도는 무엇인가요?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
    correctIndex: 1,
    explanation: '병합 정렬은 입력 데이터의 정렬 상태와 무관하게 배열을 항상 절반씩 분할하고 선형 시간으로 병합하므로 최선, 평균, 최악 모두 O(n log n)을 보장합니다.',
    createdAt: '2026-10-02T10:00:00.000Z',
  },
  {
    id: 'quiz-ds-02',
    subject: '자료구조와 알고리즘',
    category: '전공기초',
    type: 'ox',
    question: '해시 테이블(Hash Table)은 모든 상황에서 탐색 연산의 시간 복잡도가 항상 O(1)이다.',
    options: ['O (그렇다)', 'X (아니다)'],
    correctIndex: 1,
    explanation: '해시 테이블의 평균 탐색 시간은 O(1)이지만, 해시 충돌이 과도하게 발생하여 모든 키가 하나의 버킷에 몰리는 최악의 경우 O(n)까지 성능이 저하됩니다.',
    createdAt: '2026-10-02T10:05:00.000Z',
  },
  {
    id: 'quiz-os-01',
    subject: '운영체제',
    category: '전공심화',
    type: 'multiple',
    question: 'CPU가 현재 실행 중인 프로세스에서 다른 프로세스로 제어권을 넘길 때 문맥 정보를 저장·복원하는 자료구조는?',
    options: ['Page Table', 'PCB (Process Control Block)', 'FAT (File Allocation Table)', 'Interrupt Vector'],
    correctIndex: 1,
    explanation: '운영체제는 각 프로세스의 상태, 프로그램 카운터, CPU 레지스터 값 등을 PCB(프로세스 제어 블록)에 저장하고 문맥 교환 시 이를 불러옵니다.',
    createdAt: '2026-10-16T12:00:00.000Z',
  },
  {
    id: 'quiz-os-02',
    subject: '운영체제',
    category: '전공심화',
    type: 'multiple',
    question: 'FCFS 스케줄링에서 긴 실행 시간을 가진 프로세스 때문에 뒤따르는 짧은 프로세스들이 오래 대기하는 현상은?',
    options: ['기아 현상 (Starvation)', '호위 효과 (Convoy Effect)', '스래싱 (Thrashing)', '교착 상태 (Deadlock)'],
    correctIndex: 1,
    explanation: 'FCFS(선입선출)는 비선점형이므로 CPU 버스트가 큰 프로세스가 먼저 도착하면 나머지 짧은 프로세스들의 대기 시간이 크게 늘어나는 호위 효과(Convoy Effect)가 발생합니다.',
    createdAt: '2026-10-16T12:10:00.000Z',
  },
  {
    id: 'quiz-db-01',
    subject: '데이터베이스 시스템',
    category: '전공심화',
    type: 'multiple',
    question: '트랜잭션의 ACID 속성 중 "트랜잭션의 모든 연산이 완전히 수행되거나 전혀 수행되지 않아야 함"을 뜻하는 것은?',
    options: ['일관성 (Consistency)', '격리성 (Isolation)', '원자성 (Atomicity)', '지속성 (Durability)'],
    correctIndex: 2,
    explanation: '원자성(Atomicity)은 All-or-Nothing 원칙으로, 중간에 오류가 발생하면 이전 상태로 완전히 롤백(Rollback)되어야 함을 의미합니다.',
    createdAt: '2026-10-24T15:00:00.000Z',
  },
  {
    id: 'quiz-db-02',
    subject: '데이터베이스 시스템',
    category: '전공심화',
    type: 'ox',
    question: 'ANSI SQL의 Read Committed 격리 수준에서는 커밋되지 않은 타 트랜잭션의 데이터를 읽는 Dirty Read가 발생할 수 있다.',
    options: ['O (그렇다)', 'X (아니다)'],
    correctIndex: 1,
    explanation: 'Read Committed는 커밋된 데이터만 읽기 때문에 Dirty Read는 방지됩니다. Dirty Read는 가장 낮은 격리 수준인 Read Uncommitted에서 발생합니다.',
    createdAt: '2026-10-24T15:10:00.000Z',
  },
  {
    id: 'quiz-econ-01',
    subject: '거시경제학 원론',
    category: '교양',
    type: 'multiple',
    question: '한계소비성향(MPC)이 0.75인 폐쇄경제에서 정부지출을 200억 원 늘렸을 때, 단순 정부지출 승수에 따른 국민소득 증가분은?',
    options: ['400억 원', '600억 원', '800억 원', '1,000억 원'],
    correctIndex: 2,
    explanation: '정부지출 승수는 1 / (1 - MPC) = 1 / (1 - 0.75) = 4입니다. 따라서 200억 원 × 4 = 800억 원만큼 국민소득이 증가합니다.',
    createdAt: '2026-10-09T11:00:00.000Z',
  },
  {
    id: 'quiz-psy-01',
    subject: '인지심리학 입문',
    category: '교양',
    type: 'multiple',
    question: '단기기억(작업기억)의 제한된 용량을 늘리기 위해 여러 정보를 의미 있는 단위로 묶는 인지 전략은?',
    options: ['청킹 (Chunking)', '시연 소거 (Decay)', '순행 간섭 (Proactive Interference)', '감각 등록 (Sensory Register)'],
    correctIndex: 0,
    explanation: '전화번호를 3~4자리씩 끊어 외우는 것처럼 개별 항목을 의미 있는 덩어리로 묶어 기억 부담을 줄이는 전략을 청킹(Chunking)이라고 합니다.',
    createdAt: '2026-11-03T17:00:00.000Z',
  },
  {
    id: 'quiz-net-01',
    subject: '컴퓨터 네트워크',
    category: '전공기초',
    type: 'multiple',
    question: 'TCP 연결 수립 과정인 3-Way Handshake에서 두 번째 단계에 서버가 클라이언트로 보내는 플래그 조합은?',
    options: ['SYN', 'ACK', 'SYN + ACK', 'FIN + ACK'],
    correctIndex: 2,
    explanation: '클라이언트의 SYN 요청을 받은 서버는 연결 요청 수락(ACK)과 동시에 자신의 연결 요청(SYN)을 보내기 위해 SYN+ACK 패킷을 응답합니다.',
    createdAt: '2026-11-12T14:00:00.000Z',
  },
  {
    id: 'quiz-net-02',
    subject: '컴퓨터 네트워크',
    category: '전공기초',
    type: 'ox',
    question: '수신 측 버퍼의 처리 속도를 초과하지 않도록 송신 데이터의 양을 조절하는 기법은 혼잡 제어(Congestion Control)이다.',
    options: ['O (그렇다)', 'X (아니다)'],
    correctIndex: 1,
    explanation: '송신자와 수신자 간의 처리 속도 차이를 조절하는 것은 흐름 제어(Flow Control)이며, 네트워크 중간 라우터들의 과부하를 막는 것이 혼잡 제어(Congestion Control)입니다.',
    createdAt: '2026-11-12T14:05:00.000Z',
  },
  {
    id: 'quiz-edu-01',
    subject: '교육심리학',
    category: '교직',
    type: 'multiple',
    question: '비고츠키 이론에서 학습자가 교사나 유능한 또래의 도움을 받아 문제를 해결할 수 있는 잠재적 발달 수준까지의 영역은?',
    options: ['형식적 조작기', '근접발달영역 (ZPD)', '자기효능감 영역', '인지적 평형화'],
    correctIndex: 1,
    explanation: '근접발달영역(ZPD)은 혼자 해결할 수 있는 실제적 발달 수준과 성인·유능한 또래의 도움으로 해결할 수 있는 잠재적 발달 수준 사이의 간격을 뜻합니다.',
    createdAt: '2026-11-18T11:00:00.000Z',
  },
  {
    id: 'quiz-edu-02',
    subject: '교육과정 및 교육평가',
    category: '교직',
    type: 'ox',
    question: '형성평가(Formative Evaluation)는 수업이 모두 종료된 후 최종 성적 부여와 학업 성취 판정을 목적으로 실시하는 평가이다.',
    options: ['O (그렇다)', 'X (아니다)'],
    correctIndex: 1,
    explanation: '최종 성적 부여 및 자격 판정 목적의 평가는 총합평가(Summative Evaluation)이며, 형성평가는 수업 진행 도중 학습 결손을 확인하고 교수·학습 방법을 개선하기 위해 실시합니다.',
    createdAt: '2026-11-18T11:10:00.000Z',
  },
];

export const SEED_WRONG_NOTES: WrongAnswerItem[] = [
  {
    id: 'wrong-seed-1',
    questionId: 'quiz-db-02',
    subject: '데이터베이스 시스템',
    category: '전공심화',
    type: 'ox',
    question: 'ANSI SQL의 Read Committed 격리 수준에서는 커밋되지 않은 타 트랜잭션의 데이터를 읽는 Dirty Read가 발생할 수 있다.',
    options: ['O (그렇다)', 'X (아니다)'],
    correctIndex: 1,
    myAnswerIndex: 0,
    explanation: 'Read Committed는 커밋된 데이터만 읽기 때문에 Dirty Read는 방지됩니다. Dirty Read는 가장 낮은 격리 수준인 Read Uncommitted에서 발생합니다.',
    wrongCount: 1,
    lastAttemptAt: '2026-11-24T15:30:00.000Z',
    reviewed: false,
  },
  {
    id: 'wrong-seed-2',
    questionId: 'quiz-net-02',
    subject: '컴퓨터 네트워크',
    category: '전공기초',
    type: 'ox',
    question: '수신 측 버퍼의 처리 속도를 초과하지 않도록 송신 데이터의 양을 조절하는 기법은 혼잡 제어(Congestion Control)이다.',
    options: ['O (그렇다)', 'X (아니다)'],
    correctIndex: 1,
    myAnswerIndex: 0,
    explanation: '송신자와 수신자 간의 처리 속도 차이를 조절하는 것은 흐름 제어(Flow Control)이며, 네트워크 중간 라우터들의 과부하를 막는 것이 혼잡 제어(Congestion Control)입니다.',
    wrongCount: 1,
    lastAttemptAt: '2026-11-25T10:15:00.000Z',
    reviewed: false,
  },
];

export const SEED_STATS: QuizStats = {
  totalSolved: 12,
  totalCorrect: 10,
  subjectStats: {
    '자료구조와 알고리즘': {
      subject: '자료구조와 알고리즘',
      category: '전공기초',
      attempts: 3,
      correct: 3,
    },
    '운영체제': {
      subject: '운영체제',
      category: '전공심화',
      attempts: 2,
      correct: 2,
    },
    '데이터베이스 시스템': {
      subject: '데이터베이스 시스템',
      category: '전공심화',
      attempts: 3,
      correct: 2,
    },
    '거시경제학 원론': {
      subject: '거시경제학 원론',
      category: '교양',
      attempts: 2,
      correct: 2,
    },
    '컴퓨터 네트워크': {
      subject: '컴퓨터 네트워크',
      category: '전공기초',
      attempts: 2,
      correct: 1,
    },
  },
};
