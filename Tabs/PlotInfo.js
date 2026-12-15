import { Text, View, StatusBar, FlatList, StyleSheet, TouchableOpacity, useWindowDimensions, Dimensions, Pressable, ActivityIndicator, ScrollView} from 'react-native';
import MapView, { Marker, Geojson } from 'react-native-maps';
import { Location } from 'expo-location/next';
import { useState, useEffect } from 'react';

import {theme} from '../global.js'
import {textStyles} from '../styles.js'

export function PlotInfo(props){
    const {height, width, scale, fontScale} = useWindowDimensions();
    const plot_id = props.route.params.id;
    const forest = props.route.params.forest;
    const reserve = props.route.params.reserve;

    const [plotTrees, setTrees] = useState({type: null, features: []})
    const [loading, setLoading] = useState(true)

    const getPlotTrees = async (plot_id) => {
      const url = "https://ic-research2.eastus.cloudapp.azure.com:21963/app/plots/"+plot_id+"/trees";
      fetch(url)
        .then((response) => response.json())
        .then((responseJson) => {
          console.log(responseJson);
          setTrees(responseJson)
        }).finally(()=>{
          setLoading(false);
        })
        .catch((error) => {
          console.error(error);
        });
    }

    useEffect(()=>{
        getPlotTrees(plot_id)
    }, [])

    const _renderTreeItem = data => {
        return (
            <TouchableOpacity style={[styles.row, styles.shadow]} onPress={()=>{props.navigation.navigate('TreeInfo', {id: data.item.properties.id})}}>
                <Text style={textStyles.body}>{data.item.properties.id}: Plot {data.item.properties.plot_id} {data.item.properties.common_name} {data.item.properties.status}</Text>
            </TouchableOpacity>
        )
    };

    const PlotTreeList = () => {
        if (!loading){
            return (<FlatList data={plotTrees.features} keyExtractor={item => item.properties.id} renderItem={_renderTreeItem} scrollEnabled={false}/>)
        } else {
            return <ActivityIndicator/>
        }
    }

    return (
        <View style={[styles.background]}>
            <TouchableOpacity style={{backgroundColor: '#ddd', padding: 10, position: 'absolute', top: 60, left: '5%', zIndex: 999, borderRadius: 10}} onPress={()=>{props.navigation.pop()}}>
                <Text>Back</Text>
            </TouchableOpacity>
            {/* Info */}
            <ScrollView>
                <View style={[styles.container, {flex: 2}]}>
                    <Text style={[textStyles.title]}>Plot {plot_id} Info</Text>
                    <Text style={[textStyles.body]}>{`Forest: ${forest}\nReserve: ${reserve}`}</Text>
                </View>
                {/* Trees */}
                <View style={[styles.container, {flex: 20}]}>
                    <Text style={[textStyles.title]}>Trees</Text>
                    <View>
                        <PlotTreeList/>
                    </View>
                </View>
            </ScrollView>
        </View>
    )
}

const colors = theme.colors;
const styles = StyleSheet.create({
    background: {
        flex: 1,
        alignContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    container: {
        alignItems: 'center',
        marginTop: 60,
        width: null,
        gap: 20,
    },
    row: {
        flex: 1,
        padding: 10,
        marginBottom: 20,
        marginHorizontal: 10,
        width: 360,
        backgroundColor: '#DDDDDD',
        borderRadius: 10,
    },
    shadow: {
        shadowColor: '#000000',
        shadowOffset: {width: -5, height: 7},
        shadowOpacity: 0.3,
        shadowRadius: 3,
    }
})