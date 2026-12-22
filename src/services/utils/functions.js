/**
 * Obtiene solamente el título limpio de la película/serie, ignorando datos adicionales como episodios, años o subtítulos.
 * @param {string|null|undefined} title - El título principal.
 * @param {string|null|undefined} [name] - El nombre alternativo (usado si `title` está vacío).
 * @returns {string|null} El título limpio o `null` si no se proporcionó ninguno.
 */
export const getTitle = (title, name) => {
    // Si el titulo está vacío o no existe, asigna el nombre
    const titulo = title ? title : name;

    if (titulo) {
        // Si el titulo contiene el patrón "S##E## - ", extrae todo lo demás, en caso contrario, asigna el titulo original
        const newTitle = titulo.match(/^[sS]\d+[eE]\d+\s*-\s*(.*)$/i) ? titulo.match(/^[sS]\d+[eE]\d+\s*-\s*(.*)$/i)[1].trim() : titulo;

        // Si el nuevo titulo contiene algún '(' o '-', devuelve todo antes del caracter, en caso contrario, devuelve el nuevo titulo completo
        return newTitle.match(/^([^(|-]+)/) ? newTitle.match((/^([^(|-]+)/))[1].trim() : newTitle;
    }

    return null;
};

/**
 * Obtiene la URL completa de la primera imagen válida encontrada en una lista de opciones.
 * @param {Array<string|null|undefined>} images - Lista de rutas o URLs de imágenes (ej. `[posterPath, backdropPath]`).
 * @returns {string|null} La URL completa lista para renderizar o `null` si ninguna es válida.
 */
export const getImage = (images) => {
    for (const image of images) {
        if (image && /\.(jpg|jpeg|png|webp)$/i.test(image)) { // Verifica que termine en una extensión de imagen válida
            return image.startsWith("http")
                ? image
                : `https://image.tmdb.org/t/p/original${image}`;
        }
    }

    return null;
};

/**
 * Obtiene el año (o rango de años) de una película/serie, buscándolo en el título o nombre si no se proporciona directamente.
 * @param {string|number|null|undefined} year - El año explícito (si ya se conoce).
 * @param {string|null|undefined} [title] - El título principal donde buscar el año entre paréntesis.
 * @param {string|null|undefined} [name] - El nombre alternativo donde buscar el año entre paréntesis.
 * @returns {string|number|null} El año o rango encontrado (ej. `"2024"` o `"2018-2022"`), o `null` si no hay coincidencias.
 */
export const getYear = (year, title, name) => {
    // Si el año existe, lo devuelve inmediatamente
    if (year) return year;

    // Si el año no existe, se buscará en el titulo o en el nombre
    const titulo = title ? title : name;

    if (titulo) {
        const match = titulo.match(/\((\d{4}(?:\s*[-–—]\s*\d{4})?)\)\s*$/); // Expresión regular que busque un año de 4 dígitos o un rango entre paréntesis al final del string
        return match ? match[1] : null;
    }

    return null;
};

/**
 * Convierte una fecha en formato ISO (`AAAA-MM-DD`) al formato `DD/MM/AAAA`. Si la fecha es inválida, intenta extraer el año como respaldo.
 * @param {string|null|undefined} date - La fecha en formato `AAAA-MM-DD`.
 * @param {string|number|null|undefined} [year] - Año de respaldo si la fecha no es válida.
 * @param {string|null|undefined} [title] - Título de respaldo para extraer el año.
 * @param {string|null|undefined} [name] - Nombre de respaldo para extraer el año.
 * @returns {string|number} La fecha formateada (`DD/MM/AAAA`), el año de respaldo, o `'N/A'`.
 */
export const convertDate = (date, year, title, name) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/; // Formato AAAA-MM-DD

    // Verifica que la fecha no sea null ni cadena vacía y que tenga el formato correcto
    if (date && regex.test(date)) {
        const [y, m, d] = date.split('-').map(Number); // Separa la fecha por año, mes y día
        const fecha = new Date(y, m - 1, d);
        // Si el mes o el día cambiaron, la fecha original es inválida
        if (fecha.getFullYear() === y && (fecha.getMonth() + 1) === m && fecha.getDate() === d) {
            const day = d.toString().padStart(2, '0');
            const month = m.toString().padStart(2, '0');
            return `${day}/${month}/${y}`; // Nuevo formato AA/MM/AAAA
        }
    }

    // Plan B en caso de que la fecha no sea válida
    const año = getYear(year, title, name);
    return año ? año : 'N/A';
};

/**
 * Convierte una duración numérica a formato legible (ej. "1h 30m" o "45m").
 * @param {number|string} duration - El tiempo a convertir.
 * @param {'minutes' | 'seconds'} unit - La unidad de entrada (por defecto 'minutes').
 * @returns {string}
 */
export const convertDuration = (duration, unit = 'minutes') => {
    const numericValue = Number(duration);

    // Si no es un número válido o es menor o igual a 0, retorna '0m'
    if (!numericValue || numericValue <= 0) return '0m';

    // Normalizamos todo a minutos enteros
    const totalMinutes = unit === 'seconds'
        ? Math.floor(numericValue / 60)
        : Math.floor(numericValue);

    if (totalMinutes <= 0) return '0m';

    const hours = Math.floor(totalMinutes / 60);
    const minutesRemaining = totalMinutes % 60;

    let result = '';
    if (hours > 0) result += `${hours}h `;
    if (minutesRemaining > 0) result += `${minutesRemaining}m`;

    return result.trim() || '0m';
};