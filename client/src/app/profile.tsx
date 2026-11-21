<<<<<<< HEAD

import {
    Text,
    StatusBar,
    StyleSheet,
    View,
    Image,
    Pressable,
    ScrollView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    useFonts,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
} from "@expo-google-fonts/manrope";

import {
    UserRound,
    Salad,
    Bell,
    Headset,
    ChevronRight,
    LogOut,
} from "lucide-react-native";

export default function ProfileScreen() {
    const [fontsLoaded] = useFonts({
        Manrope_400Regular,
        Manrope_500Medium,
        Manrope_600SemiBold,
    });

    if (!fontsLoaded) {
        return null;
    }

    const menuItems = [
        {
            title: "Личные данные",
            icon: UserRound,
        },
        {
            title: "Настройки питания",
            icon: Salad,
        },
        {
            title: "Уведомления",
            icon: Bell,
        },
        {
            title: "Служба поддержки",
            icon: Headset,
        },
    ];

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.container}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Logo */}
                    <Image style={styles.logo} source={require("../../assets/img/logo.png")} />

                    {/* User information */}
                    <View style={styles.info}>
                        <Image
                            style={styles.avatar}
                            source={require("@/assets/img/User.jpg")}
                        />

                        <Text style={styles.name}>user</Text>

                        <Text style={styles.email}>
                            user@example.com
                        </Text>
                    </View>

                    {/* Profile menu */}
                    <View style={styles.menu}>
                        {menuItems.map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <Pressable
                                    key={index}
                                    style={({ pressed }) => [
                                        styles.infoBtn,
                                        pressed && styles.pressed,
                                    ]}
                                    onPress={() => console.log(item.title)}
                                >
                                    <View style={styles.iconContainer}>
                                        <Icon
                                            size={25}
                                            color="#0789E5"
                                            strokeWidth={2.2}
                                        />
                                    </View>

                                    <Text style={styles.infoBtnText}>
                                        {item.title}
                                    </Text>

                                    <ChevronRight
                                        size={25}
                                        color="#8295A3"
                                        strokeWidth={2.5}
                                    />
                                </Pressable>
                            );
                        })}
                    </View>

                    {/* Logout */}
                    <Pressable
                        style={({ pressed }) => [
                            styles.logoutBtn,
                            pressed && styles.pressedLogout,
                        ]}
                        onPress={() => console.log("Logout")}
                    >
                        <LogOut
                            size={26}
                            color="#EF4444"
                            strokeWidth={2.2}
                        />

                        <Text style={styles.logoutText}>
                            Выйти из аккаунта
                        </Text>
                    </Pressable>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F6FAFC",
    },

    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 10,
    },

    scrollContent: {
        paddingBottom: 20,
    },

    // Logo
    logo: {
        width: 65,
        height: 52,
    },

    // User information
    info: {
        backgroundColor: "#FFFFFF",
        borderRadius: 36,
        paddingVertical: 28,
        alignItems: "center",
        marginBottom: 44,
    },

    avatar: {
        width: 76,
        height: 76,
        borderRadius: 25,
    },

    name: {
        fontFamily: "Manrope_600SemiBold",
        fontSize: 24,
        color: "#192C38",
        marginTop: 12,
    },

    email: {
        fontFamily: "Manrope_400Regular",
        fontSize: 14,
        color: "#8295A3",
        marginTop: 2,
    },

    // Menu
    menu: {
        gap: 11,
    },

    infoBtn: {
        width: "100%",
        minHeight: 61,
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 15,
    },

    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 17,
        backgroundColor: "#E8F5FC",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 14,
    },

    infoBtnText: {
        flex: 1,
        fontFamily: "Manrope_500Medium",
        fontSize: 17,
        color: "#192C38",
    },

    pressed: {
        opacity: 0.7,
    },

    // Logout
    logoutBtn: {
        height: 58,
        backgroundColor: "#FFF0F0",
        borderRadius: 23,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        marginTop: 24,
    },

    logoutText: {
        fontFamily: "Manrope_500Medium",
        fontSize: 17,
        color: "#EF4444",
    },

    pressedLogout: {
        opacity: 0.7,
    },
=======
import { View, Text, StyleSheet, StatusBar, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import {
  useFonts,
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold
} from '@expo-google-fonts/manrope';
import {
  userRoundIcon,
  saladIcon,
  bellIcon,
  headphonesIcon,
  chevronRightIcon,
  logOutIcon,
} from '@/constants/profile-icons';

const settings = [
  { id: 'personal', label: 'Личные данные', icon: userRoundIcon },
  { id: 'nutrition', label: 'Настройки питания', icon: saladIcon },
  { id: 'notifications', label: 'Уведомления', icon: bellIcon },
  { id: 'support', label: 'Служба поддержки', icon: headphonesIcon },
];

export default function ProfileScreen() {
  let [fontsLoaded] = useFonts({
    Manrope_300Light,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar hidden={false}/>
      <View style={styles.container}>
        <Image style={styles.logo} source={require("@/assets/img/logo.png")}/>

        <View style={styles.info}>
          <Image style={styles.avatar} source={require("@/assets/img/user.jpg")} />
          <View style={styles.identity}>
            <Text style={styles.name}>user</Text>
            <Text style={styles.email}>user@example.com</Text>
          </View>
        </View>

        <View style={styles.settings}>
          {settings.map((item) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [styles.settingCard, pressed && styles.pressed]}
            >
              <View style={styles.settingIcon}>
                <SvgXml xml={item.icon} />
              </View>
              <Text style={styles.settingLabel}>{item.label}</Text>
              <SvgXml xml={chevronRightIcon} />
            </Pressable>
          ))}
        </View>

        <Pressable style={({ pressed }) => [styles.logout, pressed && styles.pressed]}>
          <SvgXml xml={logOutIcon} />
          <Text style={styles.logoutLabel}>Выйти из аккаунта</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6FAFC',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: '#F6FAFC'
  },
  logo: {
    width: 65,
    height: 52,
    marginBottom: 7,
  },
  info: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 26,
  },
  identity: {
    width: '100%',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 24,
    lineHeight: 29,
    color: '#192C38',
  },
  email: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#7F919F',
  },
  settings: {
    marginTop: 48,
    gap: 12,
  },
  settingCard: {
    height: 64,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  settingIcon: {
    width: 36,
    height: 36,
    backgroundColor: '#E7F5FE',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    lineHeight: 20,
    color: '#192C38',
  },
  logout: {
    height: 61,
    marginTop: 26,
    backgroundColor: '#FFF0F0',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  logoutLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 15,
    lineHeight: 20,
    color: '#D94C4C',
  },
  pressed: {
    opacity: 0.7,
  },
>>>>>>> 8ca0c08534c4ca28abb0ffb9c5d0000e52892213
});
