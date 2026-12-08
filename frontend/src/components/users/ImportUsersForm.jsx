import { useState } from 'react';
import userService from '../../services/userService';

function ImportUsersForm({ onSuccess, onCancel }) {

    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);

    // Descargar una plantilla con datos ficticios.
    const downloadTemplate = () => {

        const content = [
            'first_name,second_name,first_last_name,second_last_name,identification,birth_date,username,password',
            'Juan,Carlos,Piguave,Loor,1712345678,1995-05-10,JuanPiguave01,Prueba@2026',
            'Maria,Elena,Gomez,Vera,1723456789,1998-08-15,MariaGomez01,Prueba@2026',
        ].join('\n');

        const blob = new Blob(
            [content],
            { type: 'text/csv;charset=utf-8;' }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');

        link.href = url;
        link.download = 'plantilla_usuarios.csv';

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);
    };

    // Validar el archivo seleccionado.
    const handleFileChange = event => {

        const selectedFile = event.target.files[0];

        setError('');
        setResult(null);
        setFile(null);

        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith('.csv')) {

            setError('Debe seleccionar un archivo CSV.');

            event.target.value = '';

            return;
        }

        if (selectedFile.size > 2 * 1024 * 1024) {

            setError('El archivo no puede superar los 2 MB.');

            event.target.value = '';

            return;
        }

        setFile(selectedFile);
    };

    // Enviar el archivo al backend.
    const handleSubmit = async event => {

        event.preventDefault();

        if (loading) return;

        if (!file) {

            setError('Debe seleccionar un archivo.');

            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        try {

            const response = await userService.importUsers(file);

            // Conservar el resultado para mostrar el detalle.
            setResult(response);

            // Actualizar el listado de usuarios.
            onSuccess?.(response);

        } catch (requestError) {

            const response = requestError.response?.data;

            setError(
                response?.errors?.file?.[0] ??
                response?.message ??
                'No se pudo confirmar el resultado. Revise el listado antes de reintentar.'
            );

        } finally {

            setLoading(false);
        }
    };

    return (

        <div className="card border-0 shadow-sm mb-4">

            <div className="card-header bg-white py-3">

                <h5 className="mb-0">
                    <i className="bi bi-file-earmark-spreadsheet me-2" />
                    Importación masiva de usuarios
                </h5>

            </div>

            <div className="card-body">

                {error && (

                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>

                )}

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">

                        <label
                            htmlFor="usersCsv"
                            className="form-label"
                        >
                            Archivo CSV
                        </label>

                        <input
                            id="usersCsv"
                            type="file"
                            className="form-control"
                            accept=".csv,text/csv"
                            onChange={handleFileChange}
                            disabled={loading}
                            required
                        />

                        <div className="form-text">
                            Formato CSV separado por comas.
                            Tamaño máximo: 2 MB.
                        </div>

                    </div>

                    <div className="alert alert-info">

                        <i className="bi bi-info-circle me-2" />

                        Los registros válidos serán guardados.
                        Los registros incorrectos o duplicados
                        serán rechazados individualmente.

                        El correo electrónico se generará
                        automáticamente.

                    </div>

                    <div className="d-flex flex-wrap gap-2 justify-content-between">

                        <button
                            type="button"
                            className="btn btn-outline-success"
                            onClick={downloadTemplate}
                            disabled={loading}
                        >
                            <i className="bi bi-download me-2" />
                            Descargar plantilla CSV
                        </button>

                        <div className="d-flex gap-2">

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onCancel}
                                disabled={loading}
                            >
                                Cerrar
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading || !file}
                            >

                                {loading ? (

                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm me-2"
                                            aria-hidden="true"
                                        />

                                        Importando...
                                    </>

                                ) : (

                                    <>
                                        <i className="bi bi-upload me-2" />
                                        Importar usuarios
                                    </>

                                )}

                            </button>

                        </div>

                    </div>

                </form>

                {/* Resultado de la importación. */}
                {result && (

                    <div className="mt-4" aria-live="polite">

                        <hr />

                        <h5 className="mb-3">
                            Resultado de la importación
                        </h5>

                        <div className="row g-3 mb-4">

                            <div className="col-12 col-md-4">

                                <div className="card bg-light border-0">

                                    <div className="card-body">

                                        <div className="text-muted">
                                            Procesados
                                        </div>

                                        <h2 className="mb-0">
                                            {result.total}
                                        </h2>

                                    </div>

                                </div>

                            </div>

                            <div className="col-12 col-md-4">

                                <div className="card border-success">

                                    <div className="card-body">

                                        <div className="text-success">
                                            Importados
                                        </div>

                                        <h2 className="text-success mb-0">
                                            {result.imported}
                                        </h2>

                                    </div>

                                </div>

                            </div>

                            <div className="col-12 col-md-4">

                                <div className="card border-danger">

                                    <div className="card-body">

                                        <div className="text-danger">
                                            Rechazados
                                        </div>

                                        <h2 className="text-danger mb-0">
                                            {result.failed}
                                        </h2>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* Mostrar errores por fila. */}
                        {result.errors?.length > 0 && (

                            <div className="table-responsive">

                                <table className="table table-bordered table-hover">

                                    <caption className="caption-top">
                                        Detalle de registros rechazados
                                    </caption>

                                    <thead className="table-light">

                                        <tr>
                                            <th scope="col">Fila</th>
                                            <th scope="col">Error</th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {result.errors.map((item, index) => (

                                            <tr key={`${item.row}-${index}`}>

                                                <td>{item.row}</td>

                                                <td>

                                                    {item.message}

                                                    {item.fields && (

                                                        <ul className="mb-0 mt-2">

                                                            {Object.entries(item.fields).map(
                                                                ([field, messages]) => (

                                                                    <li key={field}>
                                                                        {messages.join(' ')}
                                                                    </li>

                                                                )
                                                            )}

                                                        </ul>

                                                    )}

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                        {result.total > 0 && result.failed === 0 && (

                            <div className="alert alert-success" role="status">

                                <i className="bi bi-check-circle me-2" />

                                Todos los registros fueron importados correctamente.

                            </div>

                        )}

                        {result.total === 0 && (

                            <div className="alert alert-warning">
                                El archivo no contiene registros para importar.
                            </div>

                        )}

                    </div>

                )}

            </div>

        </div>
    );
}

export default ImportUsersForm;