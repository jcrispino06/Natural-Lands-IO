import { Text, View, StatusBar, FlatList, StyleSheet, FocusAwareStatusBar, useWindowDimensions, TextInput, TouchableHighlight, Pressable, TouchableOpacity, Modal, ActivityIndicator} from 'react-native';
import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import {theme} from '../global.js'
import { textStyles } from '../styles.js';
import { Dropdown } from 'react-native-element-dropdown'; 

export function TreeList({route, navigation}) {
    const {height, width, scale, fontScale} = useWindowDimensions();
    const _renderTreeItem = data => {
        return (
            <TouchableOpacity style={[styles.row, styles.shadow]} 
                onPress={()=>{navigation.navigate('TreeInfo', {id: data.item.properties.id, name: data.item.properties.common_name, plot_id: data.item.properties.plot_id, status: data.item.properties.status})}}>
                <Text style={[textStyles.body, {}]}>Tag: {data.item.properties.id} {'\n'}Plot: {data.item.properties.plot_id} {'\n'}Common Name: {data.item.properties.common_name} {'\n'}Status: {data.item.properties.status}</Text>
            </TouchableOpacity>
        )
    };
    const _renderPlotItem = data => {
        return <TouchableOpacity style={[styles.shadow, styles.plotRow]} activeOpacity={0.3} onPress={()=>{navigation.navigate('PlotInfo', {id: data.item.properties.id, forest: data.item.properties.forest, reserve: data.item.properties.reserve})}}>
                    <Text style={[textStyles.title, {paddingHorizontal: 10, textAlign: "center"}]}>{data.item.properties.id}</Text>
                    <Text style={[textStyles.body, {paddingHorizontal: 10}]}>{`\nForest: ${data.item.properties.forest}\nReserve: ${data.item.properties.reserve}`}</Text>
                </TouchableOpacity> 
    }
    const [moreTreeInfo, setTreeInfo] = useState(false);
    const [filterSelect, setFilterSelect] = useState(false);
    const [currentSelectedTreeID, setSelectedTree] = useState();
    const [trees, setTrees] = useState({features:[]});
    const [plots, setPlots] = useState({features:[]});
    const [loading, setLoading] = useState(true);
    const [plotView, setPlotView] = useState(true);
    const [currentView, setCurrentView] = useState("Trees");
    const [dropdownFocus, setDropdownFocus] = useState(false);
    const [searchTerm, setSearchTerm] = useState(null);

    const getTrees = async () =>{
      const url = "https://ic-research2.eastus.cloudapp.azure.com:21963/app/trees";
      fetch(url)
        .then((response) => response.json())
        .then((responseJson) => {
        //   console.log(responseJson)
          setTrees(responseJson)
        }).finally(()=>{
          setLoading(false);
        })
        .catch((error) => {
          console.error(error);
        });
    }

    const getPlots = async () =>{
      const url = "https://ic-research2.eastus.cloudapp.azure.com:21963/app/plots";
      fetch(url)
        .then((response) => response.json())
        .then((responseJson) => {
          //console.log(responseJson);
          setPlots(responseJson)
        }).finally(()=>{
          setLoading(false);
        })
        .catch((error) => {
          console.error(error);
        });
    }

    useEffect(()=>{
        getTrees();
        getPlots();
    }, [])


    const SearchBar = () => {
        const dropdownOptions = [
            { label: 'Plots', value: 'Plots' },
            { label: 'Trees', value: 'Trees' },
        ]   
        return (
            <View style={[styles.search]}>
                <TextInput style={[styles.searchButtons, {flex: 4}, textStyles.body]} placeholder='Search'/>
                <Dropdown style={[styles.dropdown, dropdownFocus && { borderColor: 'blue' }]} 
                          data={dropdownOptions}
                          placeholder={currentView}
                          placeholderStyle={[textStyles.body]}
                          selectedTextStyle={textStyles.body}
                          onChange={item => {
                            setCurrentView(item.value);
                            setDropdownFocus(false);
                          }}
                          value={currentView}
                          labelField="label"/>
            </View>
        )
    }

    const FilterMenu = () => {
        return (
            <Modal visible={filterSelect} transparent={true} style={[{flex: 1}]}>
                <View style={{flex: 1, alignContent: 'center', alignItems: 'center', justifyContent: 'center'}}>
                    <View style={styles.modalView}>
                        <Text>Sort By</Text>
                        <TouchableOpacity onPress={()=>{setFilterSelect(false)}} style={styles.searchButtons}><Text>Close</Text></TouchableOpacity>
                    </View>
                </View>
            </Modal>
        )
    }

    const sortPlotFeatures = (a, b) => {
        const a_id = a.properties.id;
        const b_id = b.properties.id;
        if (a_id < b_id){
            return -1;
        } else if (a_id > b_id) {
            return 1;
        } else {
            return 0;
        }
    }

    const sortTreeFeatures = (a, b) => {
        return a.properties.id - b.properties.id;
    }

    const MainView = () => {
        if (!loading){
            if (currentView == "Plots"){
                return (
                    <FlatList data={plots.features.sort(sortPlotFeatures).sort((a,b)=>{return a.properties.id.length - b.properties.id.length})} 
                            keyExtractor={item=>item.properties.id} 
                            renderItem={_renderPlotItem} 
                            numColumns={1}/>
                )
            } else {
                return <FlatList data={trees.features.sort(sortTreeFeatures)} 
                                keyExtractor={item => item.properties.id} 
                                renderItem={_renderTreeItem}/>
            }
        } else {
            return <ActivityIndicator/>
        }
    }

    return (
    <View style={styles.background}>
        <View style={styles.container}>
            <SearchBar/>
            <View style={styles.flatlistContainer}>
                <MainView/>
            </View> 
        </View>
    </View>
  );
}

const colors = theme.colors;

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: colors.background
    },
    container: {
        flex: 1,
        backgroundColor: colors.background,
        alignItems: 'center',
        marginTop: 60,
        marginBottom: "0%",
        gap: 20
    },
    search: {
        flex: 1,
        flexDirection: "row",
        gap: "5%",
        width: '90%',
    },
    searchButtons: {
        backgroundColor: colors.button,
        paddingHorizontal: 10,
        borderRadius: 10
    },
    filterButton: {
        backgroundColor: colors.button,
        borderRadius: 10,
        padding: 20,
        textAlign: 'center',
    },
    flatlistContainer: {
        flex: 12,
        alignItems: 'right',
        width: '95%',
    },
    row: {
        flex: 1,
        padding: 10,
        width: '95%',
        marginBottom: 20,
        marginHorizontal: 10,
        backgroundColor: '#DDDDDD',
        borderRadius: 10,
    },
    plotRow: {
        flex: 1,
        width: '95%',
        backgroundColor: '#DDDDDD',
        margin: 10,
        paddingVertical: '14%',
        borderRadius: 10,
    },
    shadow: {
        shadowColor: '#000000',
        shadowOffset: {width: -5, height: 7},
        shadowOpacity: 0.3,
        shadowRadius: 3,
    },
    modalView: {
        margin: 20,
        backgroundColor: "white",
        borderRadius: 20,
        padding: 35,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2
        },
    },
    dropdown: {
        flex: 2,
        backgroundColor: colors.button,
        borderRadius: 10,
        paddingHorizontal: 8,
    },
}
)

