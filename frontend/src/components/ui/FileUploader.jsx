import { useState, useRef } from 'react';
import { Upload, X, Loader2, Image as ImageIcon, Video, FileIcon, AlertCircle } from 'lucide-react';
import { uploadFile } from '../../services/uploadService';
import { cn } from '../../utils/cn';

export const FileUploader = function (props) {
    const value = props.value;
    const onChange = props.onChange;
    const accept = props.accept || 'image/*';
    const label = props.label || 'Subir archivo';
    const hint = props.hint || '';
    const error = props.error;
    const disabled = props.disabled;
    const inputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [err, setErr] = useState('');

    const isImage = accept.indexOf('image') !== -1 && accept.indexOf('video') === -1;
    const isVideo = accept.indexOf('video') !== -1;
    const Icon = isVideo ? Video : (isImage ? ImageIcon : FileIcon);

    const onPick = async function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        setErr('');
        setUploading(true);
        const r = await uploadFile(file);
        setUploading(false);
        if (r.success) {
            onChange(r.url);
        } else {
            setErr(r.error);
        }
        e.target.value = '';
    };

    const clear = function (e) {
        e.stopPropagation();
        onChange('');
        setErr('');
    };

    const onDrop = async function (e) {
        e.preventDefault();
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (!file) return;
        setErr('');
        setUploading(true);
        const r = await uploadFile(file);
        setUploading(false);
        if (r.success) onChange(r.url); else setErr(r.error);
    };

    const finalErr = err || error;

    return (
        <div>
            <label className="block text-sm font-bold text-ink mb-2 font-heading">{label}</label>
            <div
                onDragOver={function (e) { e.preventDefault(); }}
                onDrop={onDrop}
                onClick={function () { if (!disabled && !uploading && inputRef.current) inputRef.current.click(); }}
                className={cn(
                    'relative w-full rounded-2xl border-2 border-dashed cursor-pointer transition-all',
                    finalErr ? 'border-coral-300 bg-coral-50/40' : 'border-sky-200 bg-cream hover:border-sky-400 hover:bg-sky-50/40',
                    (disabled || uploading) && 'opacity-60 cursor-not-allowed'
                )}
            >
                <input ref={inputRef} type="file" accept={accept} onChange={onPick} className="hidden" />

                {value ? (
                    <div className="relative">
                        {isImage ? (
                            <img src={value} alt="Preview" className="w-full max-h-80 object-contain rounded-2xl bg-white/50" />
                        ) : isVideo ? (
                            <video src={value} controls className="w-full max-h-80 object-contain rounded-2xl bg-ink" />
                        ) : (
                            <div className="p-6 flex items-center gap-3">
                                <FileIcon className="w-8 h-8 text-sky-500" />
                                <span className="font-body text-sm text-ink-soft break-all">{value}</span>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={clear}
                            className="absolute top-2 right-2 grid place-items-center w-9 h-9 rounded-xl bg-white/95 text-coral-500 shadow-clay hover:bg-coral-100 transition-colors"
                            aria-label="Quitar"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <div className="p-8 flex flex-col items-center justify-center gap-2 text-center">
                        {uploading ? (
                            <>
                                <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
                                <p className="font-heading font-bold text-ink">Subiendo...</p>
                                <p className="font-body text-[11px] text-ink-mute">Archivos grandes pueden tardar varios minutos</p>
                            </>
                        ) : (
                            <>
                                <span className="grid place-items-center w-14 h-14 rounded-2xl bg-sky-100 text-sky-600">
                                    <Upload className="w-6 h-6" />
                                </span>
                                <p className="font-heading font-bold text-ink">{label}</p>
                                <p className="font-body text-xs text-ink-mute max-w-xs">
                                    {hint || 'Arrastra una imagen desde tu dispositivo o haz clic para seleccionar.'}
                                </p>
                                <p className="font-body text-[10px] text-ink-mute mt-1">
                                    Formatos: JPG, PNG, WEBP, GIF, MP4, WEBM - Max 2GB
                                </p>
                            </>
                        )}
                    </div>
                )}
            </div>
            {finalErr && (
                <p className="mt-1.5 text-xs text-coral-500 font-body inline-flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {finalErr}
                </p>
            )}
        </div>
    );
};

export const GalleryUploader = function (props) {
    const value = props.value || [];
    const onChange = props.onChange;
    const disabled = props.disabled;
    const inputRef = useRef(null);
    const [uploading, setUploading] = useState(false);

    const onPick = async function (e) {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        setUploading(true);
        const urls = [];
        for (const f of files) {
            const r = await uploadFile(f);
            if (r.success) urls.push(r.url);
        }
        setUploading(false);
        onChange(value.concat(urls));
        e.target.value = '';
    };

    const remove = function (i) {
        const next = value.filter(function (_, idx) { return idx !== i; });
        onChange(next);
    };

    return (
        <div>
            <label className="block text-sm font-bold text-ink mb-2 font-heading">
                Imagenes de la galeria ({value.length})
            </label>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2 mb-3">
                {value.map(function (url, i) {
                    return (
                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden border-2 border-white shadow-clay-sm group">
                            <img src={url} alt={'Foto ' + (i + 1)} className="w-full h-full object-contain bg-white/50" />
                            <button
                                type="button"
                                onClick={function () { remove(i); }}
                                className="absolute top-1 right-1 grid place-items-center w-7 h-7 rounded-lg bg-white/95 text-coral-500 shadow-clay opacity-0 group-hover:opacity-100 transition-opacity"
                                aria-label="Quitar foto"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                            <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-full bg-ink/80 text-white text-[10px] font-heading font-bold">
                                {i + 1}
                            </span>
                        </div>
                    );
                })}
            </div>
            <button
                type="button"
                disabled={disabled || uploading}
                onClick={function () { if (inputRef.current) inputRef.current.click(); }}
                className="w-full py-4 rounded-2xl border-2 border-dashed border-sky-200 bg-cream hover:border-sky-400 hover:bg-sky-50/40 transition-all font-heading font-bold text-sm text-sky-600 inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
                {uploading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Subiendo...</>
                ) : (
                    <><Upload className="w-4 h-4" /> Agregar imagenes</>
                )}
            </button>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={onPick}
                className="hidden"
            />
            <p className="font-body text-[11px] text-ink-mute mt-2">
                Puedes seleccionar varias imagenes a la vez. Se suben automaticamente. Max 2GB por archivo.
            </p>
        </div>
    );
};

export default FileUploader;