import { useLanguage, fmt } from '../i18n/LanguageContext';
import { Shield, FileText, Users, Lock } from 'lucide-react';

export default function TermsOfService() {
  const { t } = useLanguage();
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-secondary-100 rounded-lg">
            <FileText className="w-6 h-6 text-secondary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.trm01}</h1>
            <p className="text-gray-600">{fmt(t.trm02, [new Date().toLocaleDateString('tr-TR')])}</p>
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5 text-secondary-600" />
              <span>{t.trm03}</span>
            </h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.trm04}</p>
              <p>{t.trm05}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.trm06}</li>
                <li>{t.trm07}</li>
                <li>{t.trm08}</li>
                <li>{t.trm09}</li>
                <li>{t.trm10}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Shield className="w-5 h-5 text-secondary-600" />
              <span>{t.trm11}</span>
            </h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.trm12}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.trm13}</li>
                <li>{t.trm14}</li>
                <li>{t.trm15}</li>
                <li>{t.trm16}</li>
                <li>{t.trm17}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Lock className="w-5 h-5 text-secondary-600" />
              <span>{t.trm18}</span>
            </h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.trm19}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.trm20}</li>
                <li>{t.trm21}</li>
                <li>{t.trm22}</li>
                <li>{t.trm23}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.trm24}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.trm25}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.trm26}</li>
                <li>{t.trm27}</li>
                <li>{t.trm28}</li>
                <li>{t.trm29}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.trm30}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.trm31}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.trm32}</li>
                <li>{t.trm33}</li>
                <li>{t.trm34}</li>
                <li>{t.trm35}</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.trm36}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.trm37}</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t.trm38}</h2>
            <div className="space-y-3 text-gray-700">
              <p>{t.trm39}</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>{t.trm40}</li>
                <li>{t.trm41}</li>
                <li>{t.trm42}</li>
              </ul>
            </div>
          </section>
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            {t.trm43}
          </p>
        </div>
      </div>
    </div>
  );
}