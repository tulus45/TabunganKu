export type RegencyOption = {
  code: string;
  name: string;
  type: string;
  label: string;
};

export type ProvinceOption = {
  code: string;
  name: string;
  regencies: RegencyOption[];
};

export const provinceOptions: ProvinceOption[] = [
  {
    "code": "11",
    "name": "Aceh",
    "regencies": [
      {
        "code": "11.01",
        "name": "Aceh Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Selatan"
      },
      {
        "code": "11.02",
        "name": "Aceh Tenggara",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Tenggara"
      },
      {
        "code": "11.03",
        "name": "Aceh Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Timur"
      },
      {
        "code": "11.04",
        "name": "Aceh Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Tengah"
      },
      {
        "code": "11.05",
        "name": "Aceh Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Barat"
      },
      {
        "code": "11.06",
        "name": "Aceh Besar",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Besar"
      },
      {
        "code": "11.07",
        "name": "Pidie",
        "type": "Kabupaten",
        "label": "Kabupaten Pidie"
      },
      {
        "code": "11.08",
        "name": "Aceh Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Utara"
      },
      {
        "code": "11.09",
        "name": "Simeulue",
        "type": "Kabupaten",
        "label": "Kabupaten Simeulue"
      },
      {
        "code": "11.10",
        "name": "Aceh Singkil",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Singkil"
      },
      {
        "code": "11.11",
        "name": "Bireuen",
        "type": "Kabupaten",
        "label": "Kabupaten Bireuen"
      },
      {
        "code": "11.12",
        "name": "Aceh Barat Daya",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Barat Daya"
      },
      {
        "code": "11.13",
        "name": "Gayo Lues",
        "type": "Kabupaten",
        "label": "Kabupaten Gayo Lues"
      },
      {
        "code": "11.14",
        "name": "Aceh Jaya",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Jaya"
      },
      {
        "code": "11.15",
        "name": "Nagan Raya",
        "type": "Kabupaten",
        "label": "Kabupaten Nagan Raya"
      },
      {
        "code": "11.16",
        "name": "Aceh Tamiang",
        "type": "Kabupaten",
        "label": "Kabupaten Aceh Tamiang"
      },
      {
        "code": "11.17",
        "name": "Bener Meriah",
        "type": "Kabupaten",
        "label": "Kabupaten Bener Meriah"
      },
      {
        "code": "11.18",
        "name": "Pidie Jaya",
        "type": "Kabupaten",
        "label": "Kabupaten Pidie Jaya"
      },
      {
        "code": "11.71",
        "name": "Banda Aceh",
        "type": "Kota",
        "label": "Kota Banda Aceh"
      },
      {
        "code": "11.72",
        "name": "Sabang",
        "type": "Kota",
        "label": "Kota Sabang"
      },
      {
        "code": "11.73",
        "name": "Lhokseumawe",
        "type": "Kota",
        "label": "Kota Lhokseumawe"
      },
      {
        "code": "11.74",
        "name": "Langsa",
        "type": "Kota",
        "label": "Kota Langsa"
      },
      {
        "code": "11.75",
        "name": "Subulussalam",
        "type": "Kota",
        "label": "Kota Subulussalam"
      }
    ]
  },
  {
    "code": "12",
    "name": "Sumatera Utara",
    "regencies": [
      {
        "code": "12.01",
        "name": "Tapanuli Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Tapanuli Tengah"
      },
      {
        "code": "12.02",
        "name": "Tapanuli Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Tapanuli Utara"
      },
      {
        "code": "12.03",
        "name": "Tapanuli Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Tapanuli Selatan"
      },
      {
        "code": "12.04",
        "name": "Nias",
        "type": "Kabupaten",
        "label": "Kabupaten Nias"
      },
      {
        "code": "12.05",
        "name": "Langkat",
        "type": "Kabupaten",
        "label": "Kabupaten Langkat"
      },
      {
        "code": "12.06",
        "name": "Karo",
        "type": "Kabupaten",
        "label": "Kabupaten Karo"
      },
      {
        "code": "12.07",
        "name": "Deli Serdang",
        "type": "Kabupaten",
        "label": "Kabupaten Deli Serdang"
      },
      {
        "code": "12.08",
        "name": "Simalungun",
        "type": "Kabupaten",
        "label": "Kabupaten Simalungun"
      },
      {
        "code": "12.09",
        "name": "Asahan",
        "type": "Kabupaten",
        "label": "Kabupaten Asahan"
      },
      {
        "code": "12.10",
        "name": "Labuhanbatu",
        "type": "Kabupaten",
        "label": "Kabupaten Labuhanbatu"
      },
      {
        "code": "12.11",
        "name": "Dairi",
        "type": "Kabupaten",
        "label": "Kabupaten Dairi"
      },
      {
        "code": "12.12",
        "name": "Toba",
        "type": "Kabupaten",
        "label": "Kabupaten Toba"
      },
      {
        "code": "12.13",
        "name": "Mandailing Natal",
        "type": "Kabupaten",
        "label": "Kabupaten Mandailing Natal"
      },
      {
        "code": "12.14",
        "name": "Nias Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Nias Selatan"
      },
      {
        "code": "12.15",
        "name": "Pakpak Bharat",
        "type": "Kabupaten",
        "label": "Kabupaten Pakpak Bharat"
      },
      {
        "code": "12.16",
        "name": "Humbang Hasundutan",
        "type": "Kabupaten",
        "label": "Kabupaten Humbang Hasundutan"
      },
      {
        "code": "12.17",
        "name": "Samosir",
        "type": "Kabupaten",
        "label": "Kabupaten Samosir"
      },
      {
        "code": "12.18",
        "name": "Serdang Bedagai",
        "type": "Kabupaten",
        "label": "Kabupaten Serdang Bedagai"
      },
      {
        "code": "12.19",
        "name": "Batu Bara",
        "type": "Kabupaten",
        "label": "Kabupaten Batu Bara"
      },
      {
        "code": "12.20",
        "name": "Padang Lawas Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Padang Lawas Utara"
      },
      {
        "code": "12.21",
        "name": "Padang Lawas",
        "type": "Kabupaten",
        "label": "Kabupaten Padang Lawas"
      },
      {
        "code": "12.22",
        "name": "Labuhanbatu Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Labuhanbatu Selatan"
      },
      {
        "code": "12.23",
        "name": "Labuhanbatu Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Labuhanbatu Utara"
      },
      {
        "code": "12.24",
        "name": "Nias Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Nias Utara"
      },
      {
        "code": "12.25",
        "name": "Nias Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Nias Barat"
      },
      {
        "code": "12.71",
        "name": "Medan",
        "type": "Kota",
        "label": "Kota Medan"
      },
      {
        "code": "12.72",
        "name": "Pematangsiantar",
        "type": "Kota",
        "label": "Kota Pematangsiantar"
      },
      {
        "code": "12.73",
        "name": "Sibolga",
        "type": "Kota",
        "label": "Kota Sibolga"
      },
      {
        "code": "12.74",
        "name": "Tanjungbalai",
        "type": "Kota",
        "label": "Kota Tanjungbalai"
      },
      {
        "code": "12.75",
        "name": "Binjai",
        "type": "Kota",
        "label": "Kota Binjai"
      },
      {
        "code": "12.76",
        "name": "Tebing Tinggi",
        "type": "Kota",
        "label": "Kota Tebing Tinggi"
      },
      {
        "code": "12.77",
        "name": "Padangsidimpuan",
        "type": "Kota",
        "label": "Kota Padangsidimpuan"
      },
      {
        "code": "12.78",
        "name": "Gunungsitoli",
        "type": "Kota",
        "label": "Kota Gunungsitoli"
      }
    ]
  },
  {
    "code": "13",
    "name": "Sumatera Barat",
    "regencies": [
      {
        "code": "13.01",
        "name": "Pesisir Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Pesisir Selatan"
      },
      {
        "code": "13.02",
        "name": "Solok",
        "type": "Kabupaten",
        "label": "Kabupaten Solok"
      },
      {
        "code": "13.03",
        "name": "Sijunjung",
        "type": "Kabupaten",
        "label": "Kabupaten Sijunjung"
      },
      {
        "code": "13.04",
        "name": "Tanah Datar",
        "type": "Kabupaten",
        "label": "Kabupaten Tanah Datar"
      },
      {
        "code": "13.05",
        "name": "Padang Pariaman",
        "type": "Kabupaten",
        "label": "Kabupaten Padang Pariaman"
      },
      {
        "code": "13.06",
        "name": "Agam",
        "type": "Kabupaten",
        "label": "Kabupaten Agam"
      },
      {
        "code": "13.07",
        "name": "Lima Puluh Kota",
        "type": "Kabupaten",
        "label": "Kabupaten Lima Puluh Kota"
      },
      {
        "code": "13.08",
        "name": "Pasaman",
        "type": "Kabupaten",
        "label": "Kabupaten Pasaman"
      },
      {
        "code": "13.09",
        "name": "Kepulauan Mentawai",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Mentawai"
      },
      {
        "code": "13.10",
        "name": "Dharmasraya",
        "type": "Kabupaten",
        "label": "Kabupaten Dharmasraya"
      },
      {
        "code": "13.11",
        "name": "Solok Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Solok Selatan"
      },
      {
        "code": "13.12",
        "name": "Pasaman Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Pasaman Barat"
      },
      {
        "code": "13.71",
        "name": "Padang",
        "type": "Kota",
        "label": "Kota Padang"
      },
      {
        "code": "13.72",
        "name": "Solok",
        "type": "Kota",
        "label": "Kota Solok"
      },
      {
        "code": "13.73",
        "name": "Sawahlunto",
        "type": "Kota",
        "label": "Kota Sawahlunto"
      },
      {
        "code": "13.74",
        "name": "Padang Panjang",
        "type": "Kota",
        "label": "Kota Padang Panjang"
      },
      {
        "code": "13.75",
        "name": "Bukittinggi",
        "type": "Kota",
        "label": "Kota Bukittinggi"
      },
      {
        "code": "13.76",
        "name": "Payakumbuh",
        "type": "Kota",
        "label": "Kota Payakumbuh"
      },
      {
        "code": "13.77",
        "name": "Pariaman",
        "type": "Kota",
        "label": "Kota Pariaman"
      }
    ]
  },
  {
    "code": "14",
    "name": "Riau",
    "regencies": [
      {
        "code": "14.01",
        "name": "Kampar",
        "type": "Kabupaten",
        "label": "Kabupaten Kampar"
      },
      {
        "code": "14.02",
        "name": "Indragiri Hulu",
        "type": "Kabupaten",
        "label": "Kabupaten Indragiri Hulu"
      },
      {
        "code": "14.03",
        "name": "Bengkalis",
        "type": "Kabupaten",
        "label": "Kabupaten Bengkalis"
      },
      {
        "code": "14.04",
        "name": "Indragiri Hilir",
        "type": "Kabupaten",
        "label": "Kabupaten Indragiri Hilir"
      },
      {
        "code": "14.05",
        "name": "Pelalawan",
        "type": "Kabupaten",
        "label": "Kabupaten Pelalawan"
      },
      {
        "code": "14.06",
        "name": "Rokan Hulu",
        "type": "Kabupaten",
        "label": "Kabupaten Rokan Hulu"
      },
      {
        "code": "14.07",
        "name": "Rokan Hilir",
        "type": "Kabupaten",
        "label": "Kabupaten Rokan Hilir"
      },
      {
        "code": "14.08",
        "name": "Siak",
        "type": "Kabupaten",
        "label": "Kabupaten Siak"
      },
      {
        "code": "14.09",
        "name": "Kuantan Singingi",
        "type": "Kabupaten",
        "label": "Kabupaten Kuantan Singingi"
      },
      {
        "code": "14.10",
        "name": "Kepulauan Meranti",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Meranti"
      },
      {
        "code": "14.71",
        "name": "Pekanbaru",
        "type": "Kota",
        "label": "Kota Pekanbaru"
      },
      {
        "code": "14.72",
        "name": "Dumai",
        "type": "Kota",
        "label": "Kota Dumai"
      }
    ]
  },
  {
    "code": "15",
    "name": "Jambi",
    "regencies": [
      {
        "code": "15.01",
        "name": "Kerinci",
        "type": "Kabupaten",
        "label": "Kabupaten Kerinci"
      },
      {
        "code": "15.02",
        "name": "Merangin",
        "type": "Kabupaten",
        "label": "Kabupaten Merangin"
      },
      {
        "code": "15.03",
        "name": "Sarolangun",
        "type": "Kabupaten",
        "label": "Kabupaten Sarolangun"
      },
      {
        "code": "15.04",
        "name": "Batanghari",
        "type": "Kabupaten",
        "label": "Kabupaten Batanghari"
      },
      {
        "code": "15.05",
        "name": "Muaro Jambi",
        "type": "Kabupaten",
        "label": "Kabupaten Muaro Jambi"
      },
      {
        "code": "15.06",
        "name": "Tanjung Jabung Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Tanjung Jabung Barat"
      },
      {
        "code": "15.07",
        "name": "Tanjung Jabung Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Tanjung Jabung Timur"
      },
      {
        "code": "15.08",
        "name": "Bungo",
        "type": "Kabupaten",
        "label": "Kabupaten Bungo"
      },
      {
        "code": "15.09",
        "name": "Tebo",
        "type": "Kabupaten",
        "label": "Kabupaten Tebo"
      },
      {
        "code": "15.71",
        "name": "Jambi",
        "type": "Kota",
        "label": "Kota Jambi"
      },
      {
        "code": "15.72",
        "name": "Sungai Penuh",
        "type": "Kota",
        "label": "Kota Sungai Penuh"
      }
    ]
  },
  {
    "code": "16",
    "name": "Sumatera Selatan",
    "regencies": [
      {
        "code": "16.01",
        "name": "Ogan Komering Ulu",
        "type": "Kabupaten",
        "label": "Kabupaten Ogan Komering Ulu"
      },
      {
        "code": "16.02",
        "name": "Ogan Komering Ilir",
        "type": "Kabupaten",
        "label": "Kabupaten Ogan Komering Ilir"
      },
      {
        "code": "16.03",
        "name": "Muara Enim",
        "type": "Kabupaten",
        "label": "Kabupaten Muara Enim"
      },
      {
        "code": "16.04",
        "name": "Lahat",
        "type": "Kabupaten",
        "label": "Kabupaten Lahat"
      },
      {
        "code": "16.05",
        "name": "Musi Rawas",
        "type": "Kabupaten",
        "label": "Kabupaten Musi Rawas"
      },
      {
        "code": "16.06",
        "name": "Musi Banyuasin",
        "type": "Kabupaten",
        "label": "Kabupaten Musi Banyuasin"
      },
      {
        "code": "16.07",
        "name": "Banyuasin",
        "type": "Kabupaten",
        "label": "Kabupaten Banyuasin"
      },
      {
        "code": "16.08",
        "name": "Ogan Komering Ulu Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Ogan Komering Ulu Timur"
      },
      {
        "code": "16.09",
        "name": "Ogan Komering Ulu Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Ogan Komering Ulu Selatan"
      },
      {
        "code": "16.10",
        "name": "Ogan Ilir",
        "type": "Kabupaten",
        "label": "Kabupaten Ogan Ilir"
      },
      {
        "code": "16.11",
        "name": "Empat Lawang",
        "type": "Kabupaten",
        "label": "Kabupaten Empat Lawang"
      },
      {
        "code": "16.12",
        "name": "Penukal Abab Lematang Ilir",
        "type": "Kabupaten",
        "label": "Kabupaten Penukal Abab Lematang Ilir"
      },
      {
        "code": "16.13",
        "name": "Musi Rawas Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Musi Rawas Utara"
      },
      {
        "code": "16.71",
        "name": "Palembang",
        "type": "Kota",
        "label": "Kota Palembang"
      },
      {
        "code": "16.72",
        "name": "Pagar Alam",
        "type": "Kota",
        "label": "Kota Pagar Alam"
      },
      {
        "code": "16.73",
        "name": "Lubuk Linggau",
        "type": "Kota",
        "label": "Kota Lubuk Linggau"
      },
      {
        "code": "16.74",
        "name": "Prabumulih",
        "type": "Kota",
        "label": "Kota Prabumulih"
      }
    ]
  },
  {
    "code": "17",
    "name": "Bengkulu",
    "regencies": [
      {
        "code": "17.01",
        "name": "Bengkulu Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Bengkulu Selatan"
      },
      {
        "code": "17.02",
        "name": "Rejang Lebong",
        "type": "Kabupaten",
        "label": "Kabupaten Rejang Lebong"
      },
      {
        "code": "17.03",
        "name": "Bengkulu Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Bengkulu Utara"
      },
      {
        "code": "17.04",
        "name": "Kaur",
        "type": "Kabupaten",
        "label": "Kabupaten Kaur"
      },
      {
        "code": "17.05",
        "name": "Seluma",
        "type": "Kabupaten",
        "label": "Kabupaten Seluma"
      },
      {
        "code": "17.06",
        "name": "Mukomuko",
        "type": "Kabupaten",
        "label": "Kabupaten Mukomuko"
      },
      {
        "code": "17.07",
        "name": "Lebong",
        "type": "Kabupaten",
        "label": "Kabupaten Lebong"
      },
      {
        "code": "17.08",
        "name": "Kepahiang",
        "type": "Kabupaten",
        "label": "Kabupaten Kepahiang"
      },
      {
        "code": "17.09",
        "name": "Bengkulu Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Bengkulu Tengah"
      },
      {
        "code": "17.71",
        "name": "Bengkulu",
        "type": "Kota",
        "label": "Kota Bengkulu"
      }
    ]
  },
  {
    "code": "18",
    "name": "Lampung",
    "regencies": [
      {
        "code": "18.01",
        "name": "Lampung Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Lampung Selatan"
      },
      {
        "code": "18.02",
        "name": "Lampung Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Lampung Tengah"
      },
      {
        "code": "18.03",
        "name": "Lampung Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Lampung Utara"
      },
      {
        "code": "18.04",
        "name": "Lampung Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Lampung Barat"
      },
      {
        "code": "18.05",
        "name": "Tulang Bawang",
        "type": "Kabupaten",
        "label": "Kabupaten Tulang Bawang"
      },
      {
        "code": "18.06",
        "name": "Tanggamus",
        "type": "Kabupaten",
        "label": "Kabupaten Tanggamus"
      },
      {
        "code": "18.07",
        "name": "Lampung Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Lampung Timur"
      },
      {
        "code": "18.08",
        "name": "Way Kanan",
        "type": "Kabupaten",
        "label": "Kabupaten Way Kanan"
      },
      {
        "code": "18.09",
        "name": "Pesawaran",
        "type": "Kabupaten",
        "label": "Kabupaten Pesawaran"
      },
      {
        "code": "18.10",
        "name": "Pringsewu",
        "type": "Kabupaten",
        "label": "Kabupaten Pringsewu"
      },
      {
        "code": "18.11",
        "name": "Mesuji",
        "type": "Kabupaten",
        "label": "Kabupaten Mesuji"
      },
      {
        "code": "18.12",
        "name": "Tulang Bawang Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Tulang Bawang Barat"
      },
      {
        "code": "18.13",
        "name": "Pesisir Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Pesisir Barat"
      },
      {
        "code": "18.71",
        "name": "Bandar Lampung",
        "type": "Kota",
        "label": "Kota Bandar Lampung"
      },
      {
        "code": "18.72",
        "name": "Metro",
        "type": "Kota",
        "label": "Kota Metro"
      }
    ]
  },
  {
    "code": "19",
    "name": "Kepulauan Bangka Belitung",
    "regencies": [
      {
        "code": "19.01",
        "name": "Bangka",
        "type": "Kabupaten",
        "label": "Kabupaten Bangka"
      },
      {
        "code": "19.02",
        "name": "Belitung",
        "type": "Kabupaten",
        "label": "Kabupaten Belitung"
      },
      {
        "code": "19.03",
        "name": "Bangka Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Bangka Selatan"
      },
      {
        "code": "19.04",
        "name": "Bangka Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Bangka Tengah"
      },
      {
        "code": "19.05",
        "name": "Bangka Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Bangka Barat"
      },
      {
        "code": "19.06",
        "name": "Belitung Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Belitung Timur"
      },
      {
        "code": "19.71",
        "name": "Pangkal Pinang",
        "type": "Kota",
        "label": "Kota Pangkal Pinang"
      }
    ]
  },
  {
    "code": "21",
    "name": "Kepulauan Riau",
    "regencies": [
      {
        "code": "21.01",
        "name": "Bintan",
        "type": "Kabupaten",
        "label": "Kabupaten Bintan"
      },
      {
        "code": "21.02",
        "name": "Karimun",
        "type": "Kabupaten",
        "label": "Kabupaten Karimun"
      },
      {
        "code": "21.03",
        "name": "Natuna",
        "type": "Kabupaten",
        "label": "Kabupaten Natuna"
      },
      {
        "code": "21.04",
        "name": "Lingga",
        "type": "Kabupaten",
        "label": "Kabupaten Lingga"
      },
      {
        "code": "21.05",
        "name": "Kepulauan Anambas",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Anambas"
      },
      {
        "code": "21.71",
        "name": "Batam",
        "type": "Kota",
        "label": "Kota Batam"
      },
      {
        "code": "21.72",
        "name": "Tanjung Pinang",
        "type": "Kota",
        "label": "Kota Tanjung Pinang"
      }
    ]
  },
  {
    "code": "31",
    "name": "Daerah Khusus Ibukota Jakarta",
    "regencies": [
      {
        "code": "31.01",
        "name": "Kepulauan Seribu",
        "type": "Kabupaten Administrasi",
        "label": "Kabupaten Administrasi Kepulauan Seribu"
      },
      {
        "code": "31.71",
        "name": "Jakarta Pusat",
        "type": "Kota Administrasi",
        "label": "Kota Administrasi Jakarta Pusat"
      },
      {
        "code": "31.72",
        "name": "Jakarta Utara",
        "type": "Kota Administrasi",
        "label": "Kota Administrasi Jakarta Utara"
      },
      {
        "code": "31.73",
        "name": "Jakarta Barat",
        "type": "Kota Administrasi",
        "label": "Kota Administrasi Jakarta Barat"
      },
      {
        "code": "31.74",
        "name": "Jakarta Selatan",
        "type": "Kota Administrasi",
        "label": "Kota Administrasi Jakarta Selatan"
      },
      {
        "code": "31.75",
        "name": "Jakarta Timur",
        "type": "Kota Administrasi",
        "label": "Kota Administrasi Jakarta Timur"
      }
    ]
  },
  {
    "code": "32",
    "name": "Jawa Barat",
    "regencies": [
      {
        "code": "32.01",
        "name": "Bogor",
        "type": "Kabupaten",
        "label": "Kabupaten Bogor"
      },
      {
        "code": "32.02",
        "name": "Sukabumi",
        "type": "Kabupaten",
        "label": "Kabupaten Sukabumi"
      },
      {
        "code": "32.03",
        "name": "Cianjur",
        "type": "Kabupaten",
        "label": "Kabupaten Cianjur"
      },
      {
        "code": "32.04",
        "name": "Bandung",
        "type": "Kabupaten",
        "label": "Kabupaten Bandung"
      },
      {
        "code": "32.05",
        "name": "Garut",
        "type": "Kabupaten",
        "label": "Kabupaten Garut"
      },
      {
        "code": "32.06",
        "name": "Tasikmalaya",
        "type": "Kabupaten",
        "label": "Kabupaten Tasikmalaya"
      },
      {
        "code": "32.07",
        "name": "Ciamis",
        "type": "Kabupaten",
        "label": "Kabupaten Ciamis"
      },
      {
        "code": "32.08",
        "name": "Kuningan",
        "type": "Kabupaten",
        "label": "Kabupaten Kuningan"
      },
      {
        "code": "32.09",
        "name": "Cirebon",
        "type": "Kabupaten",
        "label": "Kabupaten Cirebon"
      },
      {
        "code": "32.10",
        "name": "Majalengka",
        "type": "Kabupaten",
        "label": "Kabupaten Majalengka"
      },
      {
        "code": "32.11",
        "name": "Sumedang",
        "type": "Kabupaten",
        "label": "Kabupaten Sumedang"
      },
      {
        "code": "32.12",
        "name": "Indramayu",
        "type": "Kabupaten",
        "label": "Kabupaten Indramayu"
      },
      {
        "code": "32.13",
        "name": "Subang",
        "type": "Kabupaten",
        "label": "Kabupaten Subang"
      },
      {
        "code": "32.14",
        "name": "Purwakarta",
        "type": "Kabupaten",
        "label": "Kabupaten Purwakarta"
      },
      {
        "code": "32.15",
        "name": "Karawang",
        "type": "Kabupaten",
        "label": "Kabupaten Karawang"
      },
      {
        "code": "32.16",
        "name": "Bekasi",
        "type": "Kabupaten",
        "label": "Kabupaten Bekasi"
      },
      {
        "code": "32.17",
        "name": "Bandung Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Bandung Barat"
      },
      {
        "code": "32.18",
        "name": "Pangandaran",
        "type": "Kabupaten",
        "label": "Kabupaten Pangandaran"
      },
      {
        "code": "32.71",
        "name": "Bogor",
        "type": "Kota",
        "label": "Kota Bogor"
      },
      {
        "code": "32.72",
        "name": "Sukabumi",
        "type": "Kota",
        "label": "Kota Sukabumi"
      },
      {
        "code": "32.73",
        "name": "Bandung",
        "type": "Kota",
        "label": "Kota Bandung"
      },
      {
        "code": "32.74",
        "name": "Cirebon",
        "type": "Kota",
        "label": "Kota Cirebon"
      },
      {
        "code": "32.75",
        "name": "Bekasi",
        "type": "Kota",
        "label": "Kota Bekasi"
      },
      {
        "code": "32.76",
        "name": "Depok",
        "type": "Kota",
        "label": "Kota Depok"
      },
      {
        "code": "32.77",
        "name": "Cimahi",
        "type": "Kota",
        "label": "Kota Cimahi"
      },
      {
        "code": "32.78",
        "name": "Tasikmalaya",
        "type": "Kota",
        "label": "Kota Tasikmalaya"
      },
      {
        "code": "32.79",
        "name": "Banjar",
        "type": "Kota",
        "label": "Kota Banjar"
      }
    ]
  },
  {
    "code": "33",
    "name": "Jawa Tengah",
    "regencies": [
      {
        "code": "33.01",
        "name": "Cilacap",
        "type": "Kabupaten",
        "label": "Kabupaten Cilacap"
      },
      {
        "code": "33.02",
        "name": "Banyumas",
        "type": "Kabupaten",
        "label": "Kabupaten Banyumas"
      },
      {
        "code": "33.03",
        "name": "Purbalingga",
        "type": "Kabupaten",
        "label": "Kabupaten Purbalingga"
      },
      {
        "code": "33.04",
        "name": "Banjarnegara",
        "type": "Kabupaten",
        "label": "Kabupaten Banjarnegara"
      },
      {
        "code": "33.05",
        "name": "Kebumen",
        "type": "Kabupaten",
        "label": "Kabupaten Kebumen"
      },
      {
        "code": "33.06",
        "name": "Purworejo",
        "type": "Kabupaten",
        "label": "Kabupaten Purworejo"
      },
      {
        "code": "33.07",
        "name": "Wonosobo",
        "type": "Kabupaten",
        "label": "Kabupaten Wonosobo"
      },
      {
        "code": "33.08",
        "name": "Magelang",
        "type": "Kabupaten",
        "label": "Kabupaten Magelang"
      },
      {
        "code": "33.09",
        "name": "Boyolali",
        "type": "Kabupaten",
        "label": "Kabupaten Boyolali"
      },
      {
        "code": "33.10",
        "name": "Klaten",
        "type": "Kabupaten",
        "label": "Kabupaten Klaten"
      },
      {
        "code": "33.11",
        "name": "Sukoharjo",
        "type": "Kabupaten",
        "label": "Kabupaten Sukoharjo"
      },
      {
        "code": "33.12",
        "name": "Wonogiri",
        "type": "Kabupaten",
        "label": "Kabupaten Wonogiri"
      },
      {
        "code": "33.13",
        "name": "Karanganyar",
        "type": "Kabupaten",
        "label": "Kabupaten Karanganyar"
      },
      {
        "code": "33.14",
        "name": "Sragen",
        "type": "Kabupaten",
        "label": "Kabupaten Sragen"
      },
      {
        "code": "33.15",
        "name": "Grobogan",
        "type": "Kabupaten",
        "label": "Kabupaten Grobogan"
      },
      {
        "code": "33.16",
        "name": "Blora",
        "type": "Kabupaten",
        "label": "Kabupaten Blora"
      },
      {
        "code": "33.17",
        "name": "Rembang",
        "type": "Kabupaten",
        "label": "Kabupaten Rembang"
      },
      {
        "code": "33.18",
        "name": "Pati",
        "type": "Kabupaten",
        "label": "Kabupaten Pati"
      },
      {
        "code": "33.19",
        "name": "Kudus",
        "type": "Kabupaten",
        "label": "Kabupaten Kudus"
      },
      {
        "code": "33.20",
        "name": "Jepara",
        "type": "Kabupaten",
        "label": "Kabupaten Jepara"
      },
      {
        "code": "33.21",
        "name": "Demak",
        "type": "Kabupaten",
        "label": "Kabupaten Demak"
      },
      {
        "code": "33.22",
        "name": "Semarang",
        "type": "Kabupaten",
        "label": "Kabupaten Semarang"
      },
      {
        "code": "33.23",
        "name": "Temanggung",
        "type": "Kabupaten",
        "label": "Kabupaten Temanggung"
      },
      {
        "code": "33.24",
        "name": "Kendal",
        "type": "Kabupaten",
        "label": "Kabupaten Kendal"
      },
      {
        "code": "33.25",
        "name": "Batang",
        "type": "Kabupaten",
        "label": "Kabupaten Batang"
      },
      {
        "code": "33.26",
        "name": "Pekalongan",
        "type": "Kabupaten",
        "label": "Kabupaten Pekalongan"
      },
      {
        "code": "33.27",
        "name": "Pemalang",
        "type": "Kabupaten",
        "label": "Kabupaten Pemalang"
      },
      {
        "code": "33.28",
        "name": "Tegal",
        "type": "Kabupaten",
        "label": "Kabupaten Tegal"
      },
      {
        "code": "33.29",
        "name": "Brebes",
        "type": "Kabupaten",
        "label": "Kabupaten Brebes"
      },
      {
        "code": "33.71",
        "name": "Magelang",
        "type": "Kota",
        "label": "Kota Magelang"
      },
      {
        "code": "33.72",
        "name": "Surakarta",
        "type": "Kota",
        "label": "Kota Surakarta"
      },
      {
        "code": "33.73",
        "name": "Salatiga",
        "type": "Kota",
        "label": "Kota Salatiga"
      },
      {
        "code": "33.74",
        "name": "Semarang",
        "type": "Kota",
        "label": "Kota Semarang"
      },
      {
        "code": "33.75",
        "name": "Pekalongan",
        "type": "Kota",
        "label": "Kota Pekalongan"
      },
      {
        "code": "33.76",
        "name": "Tegal",
        "type": "Kota",
        "label": "Kota Tegal"
      }
    ]
  },
  {
    "code": "34",
    "name": "Daerah Istimewa Yogyakarta",
    "regencies": [
      {
        "code": "34.01",
        "name": "Kulon Progo",
        "type": "Kabupaten",
        "label": "Kabupaten Kulon Progo"
      },
      {
        "code": "34.02",
        "name": "Bantul",
        "type": "Kabupaten",
        "label": "Kabupaten Bantul"
      },
      {
        "code": "34.03",
        "name": "Gunungkidul",
        "type": "Kabupaten",
        "label": "Kabupaten Gunungkidul"
      },
      {
        "code": "34.04",
        "name": "Sleman",
        "type": "Kabupaten",
        "label": "Kabupaten Sleman"
      },
      {
        "code": "34.71",
        "name": "Yogyakarta",
        "type": "Kota",
        "label": "Kota Yogyakarta"
      }
    ]
  },
  {
    "code": "35",
    "name": "Jawa Timur",
    "regencies": [
      {
        "code": "35.01",
        "name": "Pacitan",
        "type": "Kabupaten",
        "label": "Kabupaten Pacitan"
      },
      {
        "code": "35.02",
        "name": "Ponorogo",
        "type": "Kabupaten",
        "label": "Kabupaten Ponorogo"
      },
      {
        "code": "35.03",
        "name": "Trenggalek",
        "type": "Kabupaten",
        "label": "Kabupaten Trenggalek"
      },
      {
        "code": "35.04",
        "name": "Tulungagung",
        "type": "Kabupaten",
        "label": "Kabupaten Tulungagung"
      },
      {
        "code": "35.05",
        "name": "Blitar",
        "type": "Kabupaten",
        "label": "Kabupaten Blitar"
      },
      {
        "code": "35.06",
        "name": "Kediri",
        "type": "Kabupaten",
        "label": "Kabupaten Kediri"
      },
      {
        "code": "35.07",
        "name": "Malang",
        "type": "Kabupaten",
        "label": "Kabupaten Malang"
      },
      {
        "code": "35.08",
        "name": "Lumajang",
        "type": "Kabupaten",
        "label": "Kabupaten Lumajang"
      },
      {
        "code": "35.09",
        "name": "Jember",
        "type": "Kabupaten",
        "label": "Kabupaten Jember"
      },
      {
        "code": "35.10",
        "name": "Banyuwangi",
        "type": "Kabupaten",
        "label": "Kabupaten Banyuwangi"
      },
      {
        "code": "35.11",
        "name": "Bondowoso",
        "type": "Kabupaten",
        "label": "Kabupaten Bondowoso"
      },
      {
        "code": "35.12",
        "name": "Situbondo",
        "type": "Kabupaten",
        "label": "Kabupaten Situbondo"
      },
      {
        "code": "35.13",
        "name": "Probolinggo",
        "type": "Kabupaten",
        "label": "Kabupaten Probolinggo"
      },
      {
        "code": "35.14",
        "name": "Pasuruan",
        "type": "Kabupaten",
        "label": "Kabupaten Pasuruan"
      },
      {
        "code": "35.15",
        "name": "Sidoarjo",
        "type": "Kabupaten",
        "label": "Kabupaten Sidoarjo"
      },
      {
        "code": "35.16",
        "name": "Mojokerto",
        "type": "Kabupaten",
        "label": "Kabupaten Mojokerto"
      },
      {
        "code": "35.17",
        "name": "Jombang",
        "type": "Kabupaten",
        "label": "Kabupaten Jombang"
      },
      {
        "code": "35.18",
        "name": "Nganjuk",
        "type": "Kabupaten",
        "label": "Kabupaten Nganjuk"
      },
      {
        "code": "35.19",
        "name": "Madiun",
        "type": "Kabupaten",
        "label": "Kabupaten Madiun"
      },
      {
        "code": "35.20",
        "name": "Magetan",
        "type": "Kabupaten",
        "label": "Kabupaten Magetan"
      },
      {
        "code": "35.21",
        "name": "Ngawi",
        "type": "Kabupaten",
        "label": "Kabupaten Ngawi"
      },
      {
        "code": "35.22",
        "name": "Bojonegoro",
        "type": "Kabupaten",
        "label": "Kabupaten Bojonegoro"
      },
      {
        "code": "35.23",
        "name": "Tuban",
        "type": "Kabupaten",
        "label": "Kabupaten Tuban"
      },
      {
        "code": "35.24",
        "name": "Lamongan",
        "type": "Kabupaten",
        "label": "Kabupaten Lamongan"
      },
      {
        "code": "35.25",
        "name": "Gresik",
        "type": "Kabupaten",
        "label": "Kabupaten Gresik"
      },
      {
        "code": "35.26",
        "name": "Bangkalan",
        "type": "Kabupaten",
        "label": "Kabupaten Bangkalan"
      },
      {
        "code": "35.27",
        "name": "Sampang",
        "type": "Kabupaten",
        "label": "Kabupaten Sampang"
      },
      {
        "code": "35.28",
        "name": "Pamekasan",
        "type": "Kabupaten",
        "label": "Kabupaten Pamekasan"
      },
      {
        "code": "35.29",
        "name": "Sumenep",
        "type": "Kabupaten",
        "label": "Kabupaten Sumenep"
      },
      {
        "code": "35.71",
        "name": "Kediri",
        "type": "Kota",
        "label": "Kota Kediri"
      },
      {
        "code": "35.72",
        "name": "Blitar",
        "type": "Kota",
        "label": "Kota Blitar"
      },
      {
        "code": "35.73",
        "name": "Malang",
        "type": "Kota",
        "label": "Kota Malang"
      },
      {
        "code": "35.74",
        "name": "Probolinggo",
        "type": "Kota",
        "label": "Kota Probolinggo"
      },
      {
        "code": "35.75",
        "name": "Pasuruan",
        "type": "Kota",
        "label": "Kota Pasuruan"
      },
      {
        "code": "35.76",
        "name": "Mojokerto",
        "type": "Kota",
        "label": "Kota Mojokerto"
      },
      {
        "code": "35.77",
        "name": "Madiun",
        "type": "Kota",
        "label": "Kota Madiun"
      },
      {
        "code": "35.78",
        "name": "Surabaya",
        "type": "Kota",
        "label": "Kota Surabaya"
      },
      {
        "code": "35.79",
        "name": "Batu",
        "type": "Kota",
        "label": "Kota Batu"
      }
    ]
  },
  {
    "code": "36",
    "name": "Banten",
    "regencies": [
      {
        "code": "36.01",
        "name": "Pandeglang",
        "type": "Kabupaten",
        "label": "Kabupaten Pandeglang"
      },
      {
        "code": "36.02",
        "name": "Lebak",
        "type": "Kabupaten",
        "label": "Kabupaten Lebak"
      },
      {
        "code": "36.03",
        "name": "Tangerang",
        "type": "Kabupaten",
        "label": "Kabupaten Tangerang"
      },
      {
        "code": "36.04",
        "name": "Serang",
        "type": "Kabupaten",
        "label": "Kabupaten Serang"
      },
      {
        "code": "36.71",
        "name": "Tangerang",
        "type": "Kota",
        "label": "Kota Tangerang"
      },
      {
        "code": "36.72",
        "name": "Cilegon",
        "type": "Kota",
        "label": "Kota Cilegon"
      },
      {
        "code": "36.73",
        "name": "Serang",
        "type": "Kota",
        "label": "Kota Serang"
      },
      {
        "code": "36.74",
        "name": "Tangerang Selatan",
        "type": "Kota",
        "label": "Kota Tangerang Selatan"
      }
    ]
  },
  {
    "code": "51",
    "name": "Bali",
    "regencies": [
      {
        "code": "51.01",
        "name": "Jembrana",
        "type": "Kabupaten",
        "label": "Kabupaten Jembrana"
      },
      {
        "code": "51.02",
        "name": "Tabanan",
        "type": "Kabupaten",
        "label": "Kabupaten Tabanan"
      },
      {
        "code": "51.03",
        "name": "Badung",
        "type": "Kabupaten",
        "label": "Kabupaten Badung"
      },
      {
        "code": "51.04",
        "name": "Gianyar",
        "type": "Kabupaten",
        "label": "Kabupaten Gianyar"
      },
      {
        "code": "51.05",
        "name": "Klungkung",
        "type": "Kabupaten",
        "label": "Kabupaten Klungkung"
      },
      {
        "code": "51.06",
        "name": "Bangli",
        "type": "Kabupaten",
        "label": "Kabupaten Bangli"
      },
      {
        "code": "51.07",
        "name": "Karangasem",
        "type": "Kabupaten",
        "label": "Kabupaten Karangasem"
      },
      {
        "code": "51.08",
        "name": "Buleleng",
        "type": "Kabupaten",
        "label": "Kabupaten Buleleng"
      },
      {
        "code": "51.71",
        "name": "Denpasar",
        "type": "Kota",
        "label": "Kota Denpasar"
      }
    ]
  },
  {
    "code": "52",
    "name": "Nusa Tenggara Barat",
    "regencies": [
      {
        "code": "52.01",
        "name": "Lombok Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Lombok Barat"
      },
      {
        "code": "52.02",
        "name": "Lombok Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Lombok Tengah"
      },
      {
        "code": "52.03",
        "name": "Lombok Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Lombok Timur"
      },
      {
        "code": "52.04",
        "name": "Sumbawa",
        "type": "Kabupaten",
        "label": "Kabupaten Sumbawa"
      },
      {
        "code": "52.05",
        "name": "Dompu",
        "type": "Kabupaten",
        "label": "Kabupaten Dompu"
      },
      {
        "code": "52.06",
        "name": "Bima",
        "type": "Kabupaten",
        "label": "Kabupaten Bima"
      },
      {
        "code": "52.07",
        "name": "Sumbawa Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Sumbawa Barat"
      },
      {
        "code": "52.08",
        "name": "Lombok Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Lombok Utara"
      },
      {
        "code": "52.71",
        "name": "Mataram",
        "type": "Kota",
        "label": "Kota Mataram"
      },
      {
        "code": "52.72",
        "name": "Bima",
        "type": "Kota",
        "label": "Kota Bima"
      }
    ]
  },
  {
    "code": "53",
    "name": "Nusa Tenggara Timur",
    "regencies": [
      {
        "code": "53.01",
        "name": "Kupang",
        "type": "Kabupaten",
        "label": "Kabupaten Kupang"
      },
      {
        "code": "53.02",
        "name": "Timor Tengah Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Timor Tengah Selatan"
      },
      {
        "code": "53.03",
        "name": "Timor Tengah Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Timor Tengah Utara"
      },
      {
        "code": "53.04",
        "name": "Belu",
        "type": "Kabupaten",
        "label": "Kabupaten Belu"
      },
      {
        "code": "53.05",
        "name": "Alor",
        "type": "Kabupaten",
        "label": "Kabupaten Alor"
      },
      {
        "code": "53.06",
        "name": "Flores Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Flores Timur"
      },
      {
        "code": "53.07",
        "name": "Sikka",
        "type": "Kabupaten",
        "label": "Kabupaten Sikka"
      },
      {
        "code": "53.08",
        "name": "Ende",
        "type": "Kabupaten",
        "label": "Kabupaten Ende"
      },
      {
        "code": "53.09",
        "name": "Ngada",
        "type": "Kabupaten",
        "label": "Kabupaten Ngada"
      },
      {
        "code": "53.10",
        "name": "Manggarai",
        "type": "Kabupaten",
        "label": "Kabupaten Manggarai"
      },
      {
        "code": "53.11",
        "name": "Sumba Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Sumba Timur"
      },
      {
        "code": "53.12",
        "name": "Sumba Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Sumba Barat"
      },
      {
        "code": "53.13",
        "name": "Lembata",
        "type": "Kabupaten",
        "label": "Kabupaten Lembata"
      },
      {
        "code": "53.14",
        "name": "Rote Ndao",
        "type": "Kabupaten",
        "label": "Kabupaten Rote Ndao"
      },
      {
        "code": "53.15",
        "name": "Manggarai Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Manggarai Barat"
      },
      {
        "code": "53.16",
        "name": "Nagekeo",
        "type": "Kabupaten",
        "label": "Kabupaten Nagekeo"
      },
      {
        "code": "53.17",
        "name": "Sumba Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Sumba Tengah"
      },
      {
        "code": "53.18",
        "name": "Sumba Barat Daya",
        "type": "Kabupaten",
        "label": "Kabupaten Sumba Barat Daya"
      },
      {
        "code": "53.19",
        "name": "Manggarai Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Manggarai Timur"
      },
      {
        "code": "53.20",
        "name": "Sabu Raijua",
        "type": "Kabupaten",
        "label": "Kabupaten Sabu Raijua"
      },
      {
        "code": "53.21",
        "name": "Malaka",
        "type": "Kabupaten",
        "label": "Kabupaten Malaka"
      },
      {
        "code": "53.71",
        "name": "Kupang",
        "type": "Kota",
        "label": "Kota Kupang"
      }
    ]
  },
  {
    "code": "61",
    "name": "Kalimantan Barat",
    "regencies": [
      {
        "code": "61.01",
        "name": "Sambas",
        "type": "Kabupaten",
        "label": "Kabupaten Sambas"
      },
      {
        "code": "61.02",
        "name": "Mempawah",
        "type": "Kabupaten",
        "label": "Kabupaten Mempawah"
      },
      {
        "code": "61.03",
        "name": "Sanggau",
        "type": "Kabupaten",
        "label": "Kabupaten Sanggau"
      },
      {
        "code": "61.04",
        "name": "Ketapang",
        "type": "Kabupaten",
        "label": "Kabupaten Ketapang"
      },
      {
        "code": "61.05",
        "name": "Sintang",
        "type": "Kabupaten",
        "label": "Kabupaten Sintang"
      },
      {
        "code": "61.06",
        "name": "Kapuas Hulu",
        "type": "Kabupaten",
        "label": "Kabupaten Kapuas Hulu"
      },
      {
        "code": "61.07",
        "name": "Bengkayang",
        "type": "Kabupaten",
        "label": "Kabupaten Bengkayang"
      },
      {
        "code": "61.08",
        "name": "Landak",
        "type": "Kabupaten",
        "label": "Kabupaten Landak"
      },
      {
        "code": "61.09",
        "name": "Sekadau",
        "type": "Kabupaten",
        "label": "Kabupaten Sekadau"
      },
      {
        "code": "61.10",
        "name": "Melawi",
        "type": "Kabupaten",
        "label": "Kabupaten Melawi"
      },
      {
        "code": "61.11",
        "name": "Kayong Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Kayong Utara"
      },
      {
        "code": "61.12",
        "name": "Kubu Raya",
        "type": "Kabupaten",
        "label": "Kabupaten Kubu Raya"
      },
      {
        "code": "61.71",
        "name": "Pontianak",
        "type": "Kota",
        "label": "Kota Pontianak"
      },
      {
        "code": "61.72",
        "name": "Singkawang",
        "type": "Kota",
        "label": "Kota Singkawang"
      }
    ]
  },
  {
    "code": "62",
    "name": "Kalimantan Tengah",
    "regencies": [
      {
        "code": "62.01",
        "name": "Kotawaringin Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Kotawaringin Barat"
      },
      {
        "code": "62.02",
        "name": "Kotawaringin Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Kotawaringin Timur"
      },
      {
        "code": "62.03",
        "name": "Kapuas",
        "type": "Kabupaten",
        "label": "Kabupaten Kapuas"
      },
      {
        "code": "62.04",
        "name": "Barito Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Barito Selatan"
      },
      {
        "code": "62.05",
        "name": "Barito Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Barito Utara"
      },
      {
        "code": "62.06",
        "name": "Katingan",
        "type": "Kabupaten",
        "label": "Kabupaten Katingan"
      },
      {
        "code": "62.07",
        "name": "Seruyan",
        "type": "Kabupaten",
        "label": "Kabupaten Seruyan"
      },
      {
        "code": "62.08",
        "name": "Sukamara",
        "type": "Kabupaten",
        "label": "Kabupaten Sukamara"
      },
      {
        "code": "62.09",
        "name": "Lamandau",
        "type": "Kabupaten",
        "label": "Kabupaten Lamandau"
      },
      {
        "code": "62.10",
        "name": "Gunung Mas",
        "type": "Kabupaten",
        "label": "Kabupaten Gunung Mas"
      },
      {
        "code": "62.11",
        "name": "Pulang Pisau",
        "type": "Kabupaten",
        "label": "Kabupaten Pulang Pisau"
      },
      {
        "code": "62.12",
        "name": "Murung Raya",
        "type": "Kabupaten",
        "label": "Kabupaten Murung Raya"
      },
      {
        "code": "62.13",
        "name": "Barito Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Barito Timur"
      },
      {
        "code": "62.71",
        "name": "Palangkaraya",
        "type": "Kota",
        "label": "Kota Palangkaraya"
      }
    ]
  },
  {
    "code": "63",
    "name": "Kalimantan Selatan",
    "regencies": [
      {
        "code": "63.01",
        "name": "Tanah Laut",
        "type": "Kabupaten",
        "label": "Kabupaten Tanah Laut"
      },
      {
        "code": "63.02",
        "name": "Kotabaru",
        "type": "Kabupaten",
        "label": "Kabupaten Kotabaru"
      },
      {
        "code": "63.03",
        "name": "Banjar",
        "type": "Kabupaten",
        "label": "Kabupaten Banjar"
      },
      {
        "code": "63.04",
        "name": "Barito Kuala",
        "type": "Kabupaten",
        "label": "Kabupaten Barito Kuala"
      },
      {
        "code": "63.05",
        "name": "Tapin",
        "type": "Kabupaten",
        "label": "Kabupaten Tapin"
      },
      {
        "code": "63.06",
        "name": "Hulu Sungai Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Hulu Sungai Selatan"
      },
      {
        "code": "63.07",
        "name": "Hulu Sungai Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Hulu Sungai Tengah"
      },
      {
        "code": "63.08",
        "name": "Hulu Sungai Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Hulu Sungai Utara"
      },
      {
        "code": "63.09",
        "name": "Tabalong",
        "type": "Kabupaten",
        "label": "Kabupaten Tabalong"
      },
      {
        "code": "63.10",
        "name": "Tanah Bumbu",
        "type": "Kabupaten",
        "label": "Kabupaten Tanah Bumbu"
      },
      {
        "code": "63.11",
        "name": "Balangan",
        "type": "Kabupaten",
        "label": "Kabupaten Balangan"
      },
      {
        "code": "63.71",
        "name": "Banjarmasin",
        "type": "Kota",
        "label": "Kota Banjarmasin"
      },
      {
        "code": "63.72",
        "name": "Banjarbaru",
        "type": "Kota",
        "label": "Kota Banjarbaru"
      }
    ]
  },
  {
    "code": "64",
    "name": "Kalimantan Timur",
    "regencies": [
      {
        "code": "64.01",
        "name": "Paser",
        "type": "Kabupaten",
        "label": "Kabupaten Paser"
      },
      {
        "code": "64.02",
        "name": "Kutai Kartanegara",
        "type": "Kabupaten",
        "label": "Kabupaten Kutai Kartanegara"
      },
      {
        "code": "64.03",
        "name": "Berau",
        "type": "Kabupaten",
        "label": "Kabupaten Berau"
      },
      {
        "code": "64.07",
        "name": "Kutai Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Kutai Barat"
      },
      {
        "code": "64.08",
        "name": "Kutai Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Kutai Timur"
      },
      {
        "code": "64.09",
        "name": "Penajam Paser Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Penajam Paser Utara"
      },
      {
        "code": "64.11",
        "name": "Mahakam Ulu",
        "type": "Kabupaten",
        "label": "Kabupaten Mahakam Ulu"
      },
      {
        "code": "64.71",
        "name": "Balikpapan",
        "type": "Kota",
        "label": "Kota Balikpapan"
      },
      {
        "code": "64.72",
        "name": "Samarinda",
        "type": "Kota",
        "label": "Kota Samarinda"
      },
      {
        "code": "64.74",
        "name": "Bontang",
        "type": "Kota",
        "label": "Kota Bontang"
      }
    ]
  },
  {
    "code": "65",
    "name": "Kalimantan Utara",
    "regencies": [
      {
        "code": "65.01",
        "name": "Bulungan",
        "type": "Kabupaten",
        "label": "Kabupaten Bulungan"
      },
      {
        "code": "65.02",
        "name": "Malinau",
        "type": "Kabupaten",
        "label": "Kabupaten Malinau"
      },
      {
        "code": "65.03",
        "name": "Nunukan",
        "type": "Kabupaten",
        "label": "Kabupaten Nunukan"
      },
      {
        "code": "65.04",
        "name": "Tana Tidung",
        "type": "Kabupaten",
        "label": "Kabupaten Tana Tidung"
      },
      {
        "code": "65.71",
        "name": "Tarakan",
        "type": "Kota",
        "label": "Kota Tarakan"
      }
    ]
  },
  {
    "code": "71",
    "name": "Sulawesi Utara",
    "regencies": [
      {
        "code": "71.01",
        "name": "Bolaang Mongondow",
        "type": "Kabupaten",
        "label": "Kabupaten Bolaang Mongondow"
      },
      {
        "code": "71.02",
        "name": "Minahasa",
        "type": "Kabupaten",
        "label": "Kabupaten Minahasa"
      },
      {
        "code": "71.03",
        "name": "Kepulauan Sangihe",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Sangihe"
      },
      {
        "code": "71.04",
        "name": "Kepulauan Talaud",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Talaud"
      },
      {
        "code": "71.05",
        "name": "Minahasa Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Minahasa Selatan"
      },
      {
        "code": "71.06",
        "name": "Minahasa Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Minahasa Utara"
      },
      {
        "code": "71.07",
        "name": "Minahasa Tenggara",
        "type": "Kabupaten",
        "label": "Kabupaten Minahasa Tenggara"
      },
      {
        "code": "71.08",
        "name": "Bolaang Mongondow Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Bolaang Mongondow Utara"
      },
      {
        "code": "71.09",
        "name": "Kep. Siau Tagulandang Biaro",
        "type": "Kabupaten",
        "label": "Kabupaten Kep. Siau Tagulandang Biaro"
      },
      {
        "code": "71.10",
        "name": "Bolaang Mongondow Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Bolaang Mongondow Timur"
      },
      {
        "code": "71.11",
        "name": "Bolaang Mongondow Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Bolaang Mongondow Selatan"
      },
      {
        "code": "71.71",
        "name": "Manado",
        "type": "Kota",
        "label": "Kota Manado"
      },
      {
        "code": "71.72",
        "name": "Bitung",
        "type": "Kota",
        "label": "Kota Bitung"
      },
      {
        "code": "71.73",
        "name": "Tomohon",
        "type": "Kota",
        "label": "Kota Tomohon"
      },
      {
        "code": "71.74",
        "name": "Kotamobagu",
        "type": "Kota",
        "label": "Kota Kotamobagu"
      }
    ]
  },
  {
    "code": "72",
    "name": "Sulawesi Tengah",
    "regencies": [
      {
        "code": "72.01",
        "name": "Banggai",
        "type": "Kabupaten",
        "label": "Kabupaten Banggai"
      },
      {
        "code": "72.02",
        "name": "Poso",
        "type": "Kabupaten",
        "label": "Kabupaten Poso"
      },
      {
        "code": "72.03",
        "name": "Donggala",
        "type": "Kabupaten",
        "label": "Kabupaten Donggala"
      },
      {
        "code": "72.04",
        "name": "Toli-Toli",
        "type": "Kabupaten",
        "label": "Kabupaten Toli-Toli"
      },
      {
        "code": "72.05",
        "name": "Buol",
        "type": "Kabupaten",
        "label": "Kabupaten Buol"
      },
      {
        "code": "72.06",
        "name": "Morowali",
        "type": "Kabupaten",
        "label": "Kabupaten Morowali"
      },
      {
        "code": "72.07",
        "name": "Banggai Kepulauan",
        "type": "Kabupaten",
        "label": "Kabupaten Banggai Kepulauan"
      },
      {
        "code": "72.08",
        "name": "Parigi Moutong",
        "type": "Kabupaten",
        "label": "Kabupaten Parigi Moutong"
      },
      {
        "code": "72.09",
        "name": "Tojo Una Una",
        "type": "Kabupaten",
        "label": "Kabupaten Tojo Una Una"
      },
      {
        "code": "72.10",
        "name": "Sigi",
        "type": "Kabupaten",
        "label": "Kabupaten Sigi"
      },
      {
        "code": "72.11",
        "name": "Banggai Laut",
        "type": "Kabupaten",
        "label": "Kabupaten Banggai Laut"
      },
      {
        "code": "72.12",
        "name": "Morowali Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Morowali Utara"
      },
      {
        "code": "72.71",
        "name": "Palu",
        "type": "Kota",
        "label": "Kota Palu"
      }
    ]
  },
  {
    "code": "73",
    "name": "Sulawesi Selatan",
    "regencies": [
      {
        "code": "73.01",
        "name": "Kepulauan Selayar",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Selayar"
      },
      {
        "code": "73.02",
        "name": "Bulukumba",
        "type": "Kabupaten",
        "label": "Kabupaten Bulukumba"
      },
      {
        "code": "73.03",
        "name": "Bantaeng",
        "type": "Kabupaten",
        "label": "Kabupaten Bantaeng"
      },
      {
        "code": "73.04",
        "name": "Jeneponto",
        "type": "Kabupaten",
        "label": "Kabupaten Jeneponto"
      },
      {
        "code": "73.05",
        "name": "Takalar",
        "type": "Kabupaten",
        "label": "Kabupaten Takalar"
      },
      {
        "code": "73.06",
        "name": "Gowa",
        "type": "Kabupaten",
        "label": "Kabupaten Gowa"
      },
      {
        "code": "73.07",
        "name": "Sinjai",
        "type": "Kabupaten",
        "label": "Kabupaten Sinjai"
      },
      {
        "code": "73.08",
        "name": "Bone",
        "type": "Kabupaten",
        "label": "Kabupaten Bone"
      },
      {
        "code": "73.09",
        "name": "Maros",
        "type": "Kabupaten",
        "label": "Kabupaten Maros"
      },
      {
        "code": "73.10",
        "name": "Pangkajene dan Kepulauan",
        "type": "Kabupaten",
        "label": "Kabupaten Pangkajene dan Kepulauan"
      },
      {
        "code": "73.11",
        "name": "Barru",
        "type": "Kabupaten",
        "label": "Kabupaten Barru"
      },
      {
        "code": "73.12",
        "name": "Soppeng",
        "type": "Kabupaten",
        "label": "Kabupaten Soppeng"
      },
      {
        "code": "73.13",
        "name": "Wajo",
        "type": "Kabupaten",
        "label": "Kabupaten Wajo"
      },
      {
        "code": "73.14",
        "name": "Sidenreng Rappang",
        "type": "Kabupaten",
        "label": "Kabupaten Sidenreng Rappang"
      },
      {
        "code": "73.15",
        "name": "Pinrang",
        "type": "Kabupaten",
        "label": "Kabupaten Pinrang"
      },
      {
        "code": "73.16",
        "name": "Enrekang",
        "type": "Kabupaten",
        "label": "Kabupaten Enrekang"
      },
      {
        "code": "73.17",
        "name": "Luwu",
        "type": "Kabupaten",
        "label": "Kabupaten Luwu"
      },
      {
        "code": "73.18",
        "name": "Tana Toraja",
        "type": "Kabupaten",
        "label": "Kabupaten Tana Toraja"
      },
      {
        "code": "73.22",
        "name": "Luwu Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Luwu Utara"
      },
      {
        "code": "73.24",
        "name": "Luwu Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Luwu Timur"
      },
      {
        "code": "73.26",
        "name": "Toraja Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Toraja Utara"
      },
      {
        "code": "73.71",
        "name": "Makassar",
        "type": "Kota",
        "label": "Kota Makassar"
      },
      {
        "code": "73.72",
        "name": "Parepare",
        "type": "Kota",
        "label": "Kota Parepare"
      },
      {
        "code": "73.73",
        "name": "Palopo",
        "type": "Kota",
        "label": "Kota Palopo"
      }
    ]
  },
  {
    "code": "74",
    "name": "Sulawesi Tenggara",
    "regencies": [
      {
        "code": "74.01",
        "name": "Kolaka",
        "type": "Kabupaten",
        "label": "Kabupaten Kolaka"
      },
      {
        "code": "74.02",
        "name": "Konawe",
        "type": "Kabupaten",
        "label": "Kabupaten Konawe"
      },
      {
        "code": "74.03",
        "name": "Muna",
        "type": "Kabupaten",
        "label": "Kabupaten Muna"
      },
      {
        "code": "74.04",
        "name": "Buton",
        "type": "Kabupaten",
        "label": "Kabupaten Buton"
      },
      {
        "code": "74.05",
        "name": "Konawe Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Konawe Selatan"
      },
      {
        "code": "74.06",
        "name": "Bombana",
        "type": "Kabupaten",
        "label": "Kabupaten Bombana"
      },
      {
        "code": "74.07",
        "name": "Wakatobi",
        "type": "Kabupaten",
        "label": "Kabupaten Wakatobi"
      },
      {
        "code": "74.08",
        "name": "Kolaka Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Kolaka Utara"
      },
      {
        "code": "74.09",
        "name": "Konawe Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Konawe Utara"
      },
      {
        "code": "74.10",
        "name": "Buton Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Buton Utara"
      },
      {
        "code": "74.11",
        "name": "Kolaka Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Kolaka Timur"
      },
      {
        "code": "74.12",
        "name": "Konawe Kepulauan",
        "type": "Kabupaten",
        "label": "Kabupaten Konawe Kepulauan"
      },
      {
        "code": "74.13",
        "name": "Muna Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Muna Barat"
      },
      {
        "code": "74.14",
        "name": "Buton Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Buton Tengah"
      },
      {
        "code": "74.15",
        "name": "Buton Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Buton Selatan"
      },
      {
        "code": "74.71",
        "name": "Kendari",
        "type": "Kota",
        "label": "Kota Kendari"
      },
      {
        "code": "74.72",
        "name": "Bau Bau",
        "type": "Kota",
        "label": "Kota Bau Bau"
      }
    ]
  },
  {
    "code": "75",
    "name": "Gorontalo",
    "regencies": [
      {
        "code": "75.01",
        "name": "Gorontalo",
        "type": "Kabupaten",
        "label": "Kabupaten Gorontalo"
      },
      {
        "code": "75.02",
        "name": "Boalemo",
        "type": "Kabupaten",
        "label": "Kabupaten Boalemo"
      },
      {
        "code": "75.03",
        "name": "Bone Bolango",
        "type": "Kabupaten",
        "label": "Kabupaten Bone Bolango"
      },
      {
        "code": "75.04",
        "name": "Pohuwato",
        "type": "Kabupaten",
        "label": "Kabupaten Pohuwato"
      },
      {
        "code": "75.05",
        "name": "Gorontalo Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Gorontalo Utara"
      },
      {
        "code": "75.71",
        "name": "Gorontalo",
        "type": "Kota",
        "label": "Kota Gorontalo"
      }
    ]
  },
  {
    "code": "76",
    "name": "Sulawesi Barat",
    "regencies": [
      {
        "code": "76.01",
        "name": "Pasangkayu",
        "type": "Kabupaten",
        "label": "Kabupaten Pasangkayu"
      },
      {
        "code": "76.02",
        "name": "Mamuju",
        "type": "Kabupaten",
        "label": "Kabupaten Mamuju"
      },
      {
        "code": "76.03",
        "name": "Mamasa",
        "type": "Kabupaten",
        "label": "Kabupaten Mamasa"
      },
      {
        "code": "76.04",
        "name": "Polewali Mandar",
        "type": "Kabupaten",
        "label": "Kabupaten Polewali Mandar"
      },
      {
        "code": "76.05",
        "name": "Majene",
        "type": "Kabupaten",
        "label": "Kabupaten Majene"
      },
      {
        "code": "76.06",
        "name": "Mamuju Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Mamuju Tengah"
      }
    ]
  },
  {
    "code": "81",
    "name": "Maluku",
    "regencies": [
      {
        "code": "81.01",
        "name": "Maluku Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Maluku Tengah"
      },
      {
        "code": "81.02",
        "name": "Maluku Tenggara",
        "type": "Kabupaten",
        "label": "Kabupaten Maluku Tenggara"
      },
      {
        "code": "81.03",
        "name": "Kepulauan Tanimbar",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Tanimbar"
      },
      {
        "code": "81.04",
        "name": "Buru",
        "type": "Kabupaten",
        "label": "Kabupaten Buru"
      },
      {
        "code": "81.05",
        "name": "Seram Bagian Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Seram Bagian Timur"
      },
      {
        "code": "81.06",
        "name": "Seram Bagian Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Seram Bagian Barat"
      },
      {
        "code": "81.07",
        "name": "Kepulauan Aru",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Aru"
      },
      {
        "code": "81.08",
        "name": "Maluku Barat Daya",
        "type": "Kabupaten",
        "label": "Kabupaten Maluku Barat Daya"
      },
      {
        "code": "81.09",
        "name": "Buru Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Buru Selatan"
      },
      {
        "code": "81.71",
        "name": "Ambon",
        "type": "Kota",
        "label": "Kota Ambon"
      },
      {
        "code": "81.72",
        "name": "Tual",
        "type": "Kota",
        "label": "Kota Tual"
      }
    ]
  },
  {
    "code": "82",
    "name": "Maluku Utara",
    "regencies": [
      {
        "code": "82.01",
        "name": "Halmahera Barat",
        "type": "Kabupaten",
        "label": "Kabupaten Halmahera Barat"
      },
      {
        "code": "82.02",
        "name": "Halmahera Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Halmahera Tengah"
      },
      {
        "code": "82.03",
        "name": "Halmahera Utara",
        "type": "Kabupaten",
        "label": "Kabupaten Halmahera Utara"
      },
      {
        "code": "82.04",
        "name": "Halmahera Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Halmahera Selatan"
      },
      {
        "code": "82.05",
        "name": "Kepulauan Sula",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Sula"
      },
      {
        "code": "82.06",
        "name": "Halmahera Timur",
        "type": "Kabupaten",
        "label": "Kabupaten Halmahera Timur"
      },
      {
        "code": "82.07",
        "name": "Pulau Morotai",
        "type": "Kabupaten",
        "label": "Kabupaten Pulau Morotai"
      },
      {
        "code": "82.08",
        "name": "Pulau Taliabu",
        "type": "Kabupaten",
        "label": "Kabupaten Pulau Taliabu"
      },
      {
        "code": "82.71",
        "name": "Ternate",
        "type": "Kota",
        "label": "Kota Ternate"
      },
      {
        "code": "82.72",
        "name": "Tidore Kepulauan",
        "type": "Kota",
        "label": "Kota Tidore Kepulauan"
      }
    ]
  },
  {
    "code": "91",
    "name": "Papua",
    "regencies": [
      {
        "code": "91.03",
        "name": "Jayapura",
        "type": "Kabupaten",
        "label": "Kabupaten Jayapura"
      },
      {
        "code": "91.05",
        "name": "Kepulauan Yapen",
        "type": "Kabupaten",
        "label": "Kabupaten Kepulauan Yapen"
      },
      {
        "code": "91.06",
        "name": "Biak Numfor",
        "type": "Kabupaten",
        "label": "Kabupaten Biak Numfor"
      },
      {
        "code": "91.10",
        "name": "Sarmi",
        "type": "Kabupaten",
        "label": "Kabupaten Sarmi"
      },
      {
        "code": "91.11",
        "name": "Keerom",
        "type": "Kabupaten",
        "label": "Kabupaten Keerom"
      },
      {
        "code": "91.15",
        "name": "Waropen",
        "type": "Kabupaten",
        "label": "Kabupaten Waropen"
      },
      {
        "code": "91.19",
        "name": "Supiori",
        "type": "Kabupaten",
        "label": "Kabupaten Supiori"
      },
      {
        "code": "91.20",
        "name": "Mamberamo Raya",
        "type": "Kabupaten",
        "label": "Kabupaten Mamberamo Raya"
      },
      {
        "code": "91.71",
        "name": "Jayapura",
        "type": "Kota",
        "label": "Kota Jayapura"
      }
    ]
  },
  {
    "code": "92",
    "name": "Papua Barat",
    "regencies": [
      {
        "code": "92.02",
        "name": "Manokwari",
        "type": "Kabupaten",
        "label": "Kabupaten Manokwari"
      },
      {
        "code": "92.03",
        "name": "Fak Fak",
        "type": "Kabupaten",
        "label": "Kabupaten Fak Fak"
      },
      {
        "code": "92.06",
        "name": "Teluk Bintuni",
        "type": "Kabupaten",
        "label": "Kabupaten Teluk Bintuni"
      },
      {
        "code": "92.07",
        "name": "Teluk Wondama",
        "type": "Kabupaten",
        "label": "Kabupaten Teluk Wondama"
      },
      {
        "code": "92.08",
        "name": "Kaimana",
        "type": "Kabupaten",
        "label": "Kabupaten Kaimana"
      },
      {
        "code": "92.11",
        "name": "Manokwari Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Manokwari Selatan"
      },
      {
        "code": "92.12",
        "name": "Pegunungan Arfak",
        "type": "Kabupaten",
        "label": "Kabupaten Pegunungan Arfak"
      }
    ]
  },
  {
    "code": "93",
    "name": "Papua Selatan",
    "regencies": [
      {
        "code": "93.01",
        "name": "Merauke",
        "type": "Kabupaten",
        "label": "Kabupaten Merauke"
      },
      {
        "code": "93.02",
        "name": "Boven Digoel",
        "type": "Kabupaten",
        "label": "Kabupaten Boven Digoel"
      },
      {
        "code": "93.03",
        "name": "Mappi",
        "type": "Kabupaten",
        "label": "Kabupaten Mappi"
      },
      {
        "code": "93.04",
        "name": "Asmat",
        "type": "Kabupaten",
        "label": "Kabupaten Asmat"
      }
    ]
  },
  {
    "code": "94",
    "name": "Papua Tengah",
    "regencies": [
      {
        "code": "94.01",
        "name": "Nabire",
        "type": "Kabupaten",
        "label": "Kabupaten Nabire"
      },
      {
        "code": "94.02",
        "name": "Puncak Jaya",
        "type": "Kabupaten",
        "label": "Kabupaten Puncak Jaya"
      },
      {
        "code": "94.03",
        "name": "Paniai",
        "type": "Kabupaten",
        "label": "Kabupaten Paniai"
      },
      {
        "code": "94.04",
        "name": "Mimika",
        "type": "Kabupaten",
        "label": "Kabupaten Mimika"
      },
      {
        "code": "94.05",
        "name": "Puncak",
        "type": "Kabupaten",
        "label": "Kabupaten Puncak"
      },
      {
        "code": "94.06",
        "name": "Dogiyai",
        "type": "Kabupaten",
        "label": "Kabupaten Dogiyai"
      },
      {
        "code": "94.07",
        "name": "Intan Jaya",
        "type": "Kabupaten",
        "label": "Kabupaten Intan Jaya"
      },
      {
        "code": "94.08",
        "name": "Deiyai",
        "type": "Kabupaten",
        "label": "Kabupaten Deiyai"
      }
    ]
  },
  {
    "code": "95",
    "name": "Papua Pegunungan",
    "regencies": [
      {
        "code": "95.01",
        "name": "Jayawijaya",
        "type": "Kabupaten",
        "label": "Kabupaten Jayawijaya"
      },
      {
        "code": "95.02",
        "name": "Pegunungan Bintang",
        "type": "Kabupaten",
        "label": "Kabupaten Pegunungan Bintang"
      },
      {
        "code": "95.03",
        "name": "Yahukimo",
        "type": "Kabupaten",
        "label": "Kabupaten Yahukimo"
      },
      {
        "code": "95.04",
        "name": "Tolikara",
        "type": "Kabupaten",
        "label": "Kabupaten Tolikara"
      },
      {
        "code": "95.05",
        "name": "Mamberamo Tengah",
        "type": "Kabupaten",
        "label": "Kabupaten Mamberamo Tengah"
      },
      {
        "code": "95.06",
        "name": "Yalimo",
        "type": "Kabupaten",
        "label": "Kabupaten Yalimo"
      },
      {
        "code": "95.07",
        "name": "Lanny Jaya",
        "type": "Kabupaten",
        "label": "Kabupaten Lanny Jaya"
      },
      {
        "code": "95.08",
        "name": "Nduga",
        "type": "Kabupaten",
        "label": "Kabupaten Nduga"
      }
    ]
  },
  {
    "code": "96",
    "name": "Papua Barat Daya",
    "regencies": [
      {
        "code": "96.01",
        "name": "Sorong",
        "type": "Kabupaten",
        "label": "Kabupaten Sorong"
      },
      {
        "code": "96.02",
        "name": "Sorong Selatan",
        "type": "Kabupaten",
        "label": "Kabupaten Sorong Selatan"
      },
      {
        "code": "96.03",
        "name": "Raja Ampat",
        "type": "Kabupaten",
        "label": "Kabupaten Raja Ampat"
      },
      {
        "code": "96.04",
        "name": "Tambrauw",
        "type": "Kabupaten",
        "label": "Kabupaten Tambrauw"
      },
      {
        "code": "96.05",
        "name": "Maybrat",
        "type": "Kabupaten",
        "label": "Kabupaten Maybrat"
      },
      {
        "code": "96.71",
        "name": "Sorong",
        "type": "Kota",
        "label": "Kota Sorong"
      }
    ]
  }
];

export function getProvinceByName(name: string) {
  return provinceOptions.find((province) => province.name === name) ?? null;
}

export function getRegencyOptions(provinceName: string) {
  return getProvinceByName(provinceName)?.regencies ?? [];
}
