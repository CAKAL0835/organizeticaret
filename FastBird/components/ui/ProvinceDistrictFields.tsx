import React from 'react';
import { View } from 'react-native';
import SelectField from './SelectField';
import { PROVINCE_NAMES, districtsOf } from '../../constants/turkeyLocations';
import { useI18n } from '../../i18n';

interface Props {
  city: string;
  district: string;
  onChange: (next: { city: string; district: string }) => void;
  cityError?: string;
  districtError?: string;
}

/**
 * İl ve ilçe seçimi (81 il, 973 ilçe). İlçe listesi seçilen ile göre gelir;
 * il değişince ilçe sıfırlanır. Mahalle ayrıca elle yazılır.
 */
export default function ProvinceDistrictFields({ city, district, onChange, cityError, districtError }: Props) {
  const { t } = useI18n();
  const common = { searchPlaceholder: t.picker.search, noResults: t.picker.noResults, closeLabel: t.common.close };

  return (
    <View style={{ gap: 15 }}>
      <SelectField
        {...common}
        placeholder={t.auth.city}
        title={t.picker.selectCity}
        value={city}
        options={PROVINCE_NAMES}
        error={cityError}
        onChange={(v) => onChange({ city: v, district: v === city ? district : '' })}
      />
      <SelectField
        {...common}
        placeholder={t.auth.district}
        title={t.picker.selectDistrict}
        value={district}
        options={districtsOf(city)}
        error={districtError}
        disabled={!city}
        disabledHint={t.picker.selectCityFirst}
        onChange={(v) => onChange({ city, district: v })}
      />
    </View>
  );
}
