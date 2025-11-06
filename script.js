// Constantes de configuração da aplicação
const QUOTES_ENDPOINT = 'https://example.com/api/quotes.json';

// Dados fallback calculados dinamicamente para garantir funcionamento offline
function createFallbackQuotes() {
  const today = new Date();
  const currentQuoteDate = formatDateToISO(today);
  const oldQuoteReference = new Date(today);
  oldQuoteReference.setDate(today.getDate() - 10);
  const oldQuoteDate = formatDateToISO(oldQuoteReference);

  return [
    { codigo: 'EUR', valor: 1.07, data: currentQuoteDate },
    { codigo: 'BRL', valor: 5.65, data: oldQuoteDate },
    { codigo: 'JPY', valor: 151.87, data: currentQuoteDate },
  ];
}

// Helper para formatar datas no padrão ISO YYYY-MM-DD
function formatDateToISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Busca as cotações na API remota.
 * Caso a requisição falhe, retorna dados mock e sinaliza o fallback.
 */
async function fetchQuotes(url) {
  const fallback = createFallbackQuotes();

  try {
    const response = await fetch(url, { cache: 'no-store' });

    if (!response.ok) {
      throw new Error(`Resposta inesperada do servidor: ${response.status}`);
    }

    const payload = await response.json();

    if (!Array.isArray(payload)) {
      throw new Error('Formato de resposta inválido: esperado um array.');
    }

    return { data: payload, fromFallback: false };
  } catch (error) {
    console.warn('Falha ao buscar cotações, utilizando fallback local.', error);
    return {
      data: fallback,
      fromFallback: true,
      error,
    };
  }
}

/**
 * Determina se uma data ISO é mais antiga que sete dias.
 * @param {string} isoDateString - Data no formato YYYY-MM-DD.
 * @returns {boolean} Verdadeiro quando a data é mais antiga que uma semana.
 */
function isOlderThanOneWeek(isoDateString) {
  const targetDate = new Date(isoDateString);

  if (Number.isNaN(targetDate.getTime())) {
    return true;
  }

  const now = new Date();
  const diffInMilliseconds = now.getTime() - targetDate.getTime();
  const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;

  return diffInMilliseconds > sevenDaysInMs;
}

/**
 * Constrói a tabela de cotações utilizando DOM puro.
 * @param {Array} data - Lista de objetos de cotação.
 * @returns {HTMLTableElement} Tabela montada com cabeçalho e corpo.
 */
function buildQuotesTable(data) {
  const table = document.createElement('table');
  table.classList.add('quotes-table');
  table.setAttribute('aria-label', 'Tabela de cotações de moedas');

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');

  const headers = [
    { label: 'Código', key: 'codigo' },
    { label: 'Cotação vs. USD', key: 'valor' },
    { label: 'Data', key: 'data' },
  ];

  headers.forEach(({ label }) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = label;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');

  data.forEach((quote) => {
    const { codigo, valor, data: dataISO } = quote;
    const tableRow = document.createElement('tr');
    const isOutdated = isOlderThanOneWeek(dataISO);

    tableRow.classList.add(isOutdated ? 'quote-row--old' : 'quote-row--recent');

    const codeCell = document.createElement('td');
    codeCell.textContent = codigo || 'N/D';

    const valueCell = document.createElement('td');
    const numericValue = Number(valor);
    valueCell.textContent = Number.isFinite(numericValue)
      ? numericValue.toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 4,
        })
      : 'N/D';

    const dateCell = document.createElement('td');
    dateCell.textContent = dataISO || 'N/D';

    tableRow.append(codeCell, valueCell, dateCell);
    tbody.appendChild(tableRow);
  });

  table.appendChild(tbody);

  return table;
}

/**
 * Encapsula a renderização das seções na estrutura principal.
 * @param {HTMLElement} container - Elemento que receberá o conteúdo.
 * @param {HTMLElement} contentNode - Nó com a seção construída.
 */
function renderSection(container, contentNode) {
  container.appendChild(contentNode);
}

// ---------------------------------------------------------------------------
// Construção das seções da página
// ---------------------------------------------------------------------------

function createPageComponent() {
  const main = document.createElement('main');
  main.id = 'dashboard';
  main.classList.add('dashboard-grid');
  main.setAttribute('role', 'main');
  main.setAttribute('aria-live', 'polite');
  return main;
}

function createSectionShell({ title, description, sectionClass = '' }) {
  const section = document.createElement('section');
  section.classList.add('content-section');
  if (sectionClass) {
    section.classList.add(sectionClass);
  }

  if (title) {
    const header = document.createElement('header');
    const heading = document.createElement('h2');
    heading.classList.add('section-title');
    heading.textContent = title;
    header.appendChild(heading);

    if (description) {
      const paragraph = document.createElement('p');
      paragraph.classList.add('section-description');
      paragraph.textContent = description;
      header.appendChild(paragraph);
    }

    section.appendChild(header);
  }

  return section;
}

function createVideoSection() {
  const section = createSectionShell({
    title: 'Vídeo em Destaque',
    description: 'Assista ao conteúdo destacado da semana.',
    sectionClass: 'video-section',
  });

  const mediaFrame = document.createElement('div');
  mediaFrame.classList.add('media-frame');

  const iframe = document.createElement('iframe');
  iframe.src = 'https://www.youtube.com/embed/3fumBcKC6RE';
  iframe.title = 'Player de vídeo com conteúdo do YouTube';
  iframe.allowFullscreen = true;
  iframe.setAttribute('loading', 'lazy');
  iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');

  mediaFrame.appendChild(iframe);
  section.appendChild(mediaFrame);

  return section;
}

function createGallerySection() {
  const section = createSectionShell({
    title: 'Galeria de Inspirações',
    description: 'Quatro registros visuais em um layout 2×2.',
    sectionClass: 'gallery-section',
  });

  const galleryGrid = document.createElement('div');
  galleryGrid.classList.add('gallery-grid');

  const galleryImages = [
    {
      alt: 'Paisagem litorânea com pôr do sol alaranjado',
      src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="a" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23FF9966"/><stop offset="100%" stop-color="%23FF5E62"/></linearGradient></defs><rect width="100" height="100" fill="url(%23a)"/><circle cx="50" cy="60" r="25" fill="%23FFD27F" opacity="0.9"/><rect y="70" width="100" height="30" fill="%2326517D" opacity="0.7"/></svg>',
    },
    {
      alt: 'Floresta densa vista de cima com árvores verdes',
      src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230B8457"/><circle cx="30" cy="30" r="20" fill="%2315A76C"/><circle cx="70" cy="40" r="28" fill="%23067046" opacity="0.9"/><circle cx="50" cy="75" r="22" fill="%2312C48B" opacity="0.8"/></svg>',
    },
    {
      alt: 'Montanhas com neve sob céu estrelado',
      src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%231F2A44"/><polygon points="10,85 40,40 70,85" fill="%23FFFFFF" opacity="0.85"/><polygon points="40,85 70,45 95,85" fill="%23D8DEE9" opacity="0.9"/><circle cx="80" cy="20" r="6" fill="%23F9F871"/><circle cx="20" cy="18" r="2" fill="%23F9F871"/><circle cx="50" cy="12" r="3" fill="%23F9F871"/></svg>',
    },
    {
      alt: 'Cidade iluminada ao anoitecer com reflexos na água',
      src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23202844"/><rect x="10" y="20" width="15" height="60" fill="%23F05D5E"/><rect x="30" y="25" width="12" height="55" fill="%23F0A202"/><rect x="46" y="18" width="18" height="62" fill="%2390DDF0"/><rect x="68" y="28" width="12" height="52" fill="%23F48C06"/><rect y="80" width="100" height="20" fill="%2315152E"/><rect y="80" width="100" height="10" fill="%23577BCE" opacity="0.8"/></svg>',
    },
  ];

  galleryImages.forEach(({ alt, src }) => {
    const figure = document.createElement('figure');
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    figure.appendChild(img);
    galleryGrid.appendChild(figure);
  });

  section.appendChild(galleryGrid);

  return section;
}

function createQuotesSection() {
  const section = createSectionShell({
    title: 'Cotações de Moedas',
    sectionClass: 'quotes-section',
  });

  const header = section.querySelector('header');

  // Remove qualquer descrição padrão e reconstrói o cabeçalho conforme a especificação
  if (header) {
    header.innerHTML = '';
    header.classList.add('quotes-header');

    const leftLogo = document.createElement('img');
    leftLogo.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="18" fill="%232A6F97"/><text x="50" y="58" font-size="48" text-anchor="middle" fill="%23FFFFFF" font-family="Arial, sans-serif">FX</text></svg>';
    leftLogo.alt = 'Logotipo decorativo de câmbio à esquerda';

    const heading = document.createElement('h1');
    heading.classList.add('section-title');
    heading.textContent = 'Cotações de Moedas';

    const rightLogo = document.createElement('img');
    rightLogo.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="18" fill="%23F05D5E"/><text x="50" y="58" font-size="48" text-anchor="middle" fill="%23FFFFFF" font-family="Arial, sans-serif">$</text></svg>';
    rightLogo.alt = 'Logotipo decorativo de câmbio à direita';

    header.append(leftLogo, heading, rightLogo);
  }

  const description = document.createElement('p');
  description.classList.add('section-description');
  description.textContent = 'Acompanhe as principais moedas comparadas ao dólar americano.';

  const contentWrapper = document.createElement('div');
  const feedbackMessage = document.createElement('p');
  feedbackMessage.classList.add('quotes-feedback');
  feedbackMessage.setAttribute('role', 'status');
  feedbackMessage.textContent = 'Carregando cotações...';

  contentWrapper.appendChild(feedbackMessage);
  section.append(description, contentWrapper);

  return { section, contentWrapper, feedbackMessage };
}

function createTextSection() {
  const section = createSectionShell({
    title: 'Leitura Recomendada',
    description: 'Artigo selecionado com insights de tecnologia e finanças.',
    sectionClass: 'text-section',
  });

  const scrollable = document.createElement('div');
  scrollable.classList.add('scrollable-text');
  scrollable.setAttribute('role', 'region');
  scrollable.setAttribute('aria-label', 'Artigo completo com rolagem');

  const paragraphs = [
    'A transformação digital tem impactado diretamente a forma como empresas organizam seus fluxos de trabalho. Plataformas integradas oferecem uma visão holística de dados, permitindo que gestores identifiquem tendências com rapidez e tomem decisões mais assertivas.',
    'No universo financeiro, o acompanhamento em tempo real das cotações é essencial para mitigar riscos. Estratégias de hedge e diversificação ganham destaque em cenários voláteis, especialmente quando combinadas a análises de dados provenientes de múltiplas fontes globais.',
    'Além da automação, habilidades humanas como colaboração interdisciplinar e pensamento crítico continuam sendo peças centrais para o sucesso de projetos. Equipes que valorizam aprendizado contínuo conseguem adaptar-se a mudanças e responder com inovação.',
    'Por fim, a cultura organizacional baseada em dados fortalece a transparência e a confiança entre áreas. Investir em ferramentas acessíveis e em uma comunicação clara aproxima tecnologia e pessoas, criando experiências mais inclusivas para clientes e colaboradores.',
  ];

  paragraphs.forEach((text) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    scrollable.appendChild(paragraph);
  });

  section.appendChild(scrollable);
  return section;
}

// ---------------------------------------------------------------------------
// Inicialização da aplicação
// ---------------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('app');
  const page = createPageComponent();

  renderSection(root, page);
  renderSection(page, createVideoSection());
  renderSection(page, createGallerySection());

  const { section: quotesSection, contentWrapper } = createQuotesSection();
  renderSection(page, quotesSection);

  renderSection(page, createTextSection());

  const { data, fromFallback } = await fetchQuotes(QUOTES_ENDPOINT);

  contentWrapper.innerHTML = '';

  try {
    const table = buildQuotesTable(data);
    contentWrapper.appendChild(table);
  } catch (error) {
    console.error('Erro ao montar a tabela de cotações.', error);
    const errorMessage = document.createElement('p');
    errorMessage.classList.add('quotes-feedback');
    errorMessage.textContent = 'Não foi possível exibir as cotações no momento.';
    contentWrapper.appendChild(errorMessage);
    return;
  }

  if (fromFallback) {
    const warning = document.createElement('p');
    warning.classList.add('quotes-feedback');
    warning.textContent = 'Não foi possível obter dados atualizados. Exibindo informações mais recentes disponíveis.';
    contentWrapper.appendChild(warning);
  } else {
    const successMessage = document.createElement('p');
    successMessage.classList.add('quotes-feedback');
    successMessage.textContent = 'Cotações atualizadas com sucesso.';
    contentWrapper.appendChild(successMessage);
  }
});
