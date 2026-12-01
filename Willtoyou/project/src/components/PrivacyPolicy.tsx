import { useLanguage, fmt } from '../i18n/LanguageContext';
import { Shield, Eye, Database, Lock, Users } from 'lucide-react';

export default function PrivacyPolicy() {
  const { t } = useLanguage();
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-primary-100 rounded-lg">
            <Shield className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.pol01}</h1>
            <p className="text-gray-600">{fmt(t.pol02, [new Date().toLocaleDateString('tr-TR')])}</p>
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Database className="w-5 h-5 text-primary-600" />
              <span>{t.pol03}</span>
            </h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol04}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>{t.pol05}</strong> {t.pol06}</li>
                <li><strong>{t.pol07}</strong> {t.pol08}</li>
                <li><strong>{t.pol09}</strong> {t.pol10}</li>
                <li><strong>{t.pol11}</strong> {t.pol12}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Eye className="w-5 h-5 text-primary-600" />
              <span>{t.pol13}</span>
            </h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol14}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.pol15}</li>
                <li>{t.pol16}</li>
                <li>{t.pol17}</li>
                <li>{t.pol18}</li>
                <li>{t.pol19}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Lock className="w-5 h-5 text-primary-600" />
              <span>{t.pol20}</span>
            </h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol21}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>{t.pol22}</strong> {t.pol23}</li>
                <li><strong>{t.pol24}</strong> {t.pol25}</li>
                <li><strong>{t.pol26}</strong> {t.pol27}</li>
                <li><strong>{t.pol28}</strong> {t.pol29}</li>
                <li><strong>{t.pol30}</strong> {t.pol31}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5 text-primary-600" />
              <span>{t.pol32}</span>
            </h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol33}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.pol34}</li>
                <li>{t.pol35}</li>
                <li>{t.pol36}</li>
                <li>{t.pol37}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.pol38}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol39}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>{t.pol40}</strong> {t.pol41}</li>
                <li><strong>{t.pol42}</strong> {t.pol43}</li>
                <li><strong>{t.pol44}</strong> {t.pol45}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.pol46}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol47}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.pol48}</li>
                <li>{t.pol49}</li>
                <li>{t.pol50}</li>
                <li>{t.pol51}</li>
                <li>{t.pol52}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.pol53}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol54}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>{t.pol55}</strong> {t.pol56}</li>
                <li><strong>{t.pol57}</strong> {t.pol58}</li>
                <li><strong>{t.pol59}</strong> {t.pol60}</li>
                <li><strong>{t.pol61}</strong> {t.pol62}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.pol63}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol64}</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.pol65}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.pol66}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.pol67}</li>
                <li>{t.pol68}</li>
              </ul>
            </div>
          </section>
        </div>

        <div className="mt-8 p-4 bg-primary-50 rounded-lg">
          <p className="text-sm text-primary-800">
            <strong>{t.pol69}</strong> {t.pol70}
          </p>
        </div>
      </div>
    </div>
  );
}