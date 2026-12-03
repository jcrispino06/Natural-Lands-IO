import { Text, View, StatusBar, FlatList, StyleSheet, TouchableOpacity, useWindowDimensions, Dimensions, Pressable} from 'react-native';
import MapView, { Marker, Geojson } from 'react-native-maps';
import { Location } from 'expo-location/next';
import { useState, useEffect } from 'react';
import theme from '../global.js'
import {textStyles} from '../styles.js'

export const TreeInfo = (props) => {
    const tree_id = props.route.params.id;
    const [treeInfo, setTreeInfo] = useState({id: tree_id, measurements:[]})
    const [loading, setLoading] = useState(true);

    const loadTree = (id) => {
        const url = `https://ic-research2.eastus.cloudapp.azure.com:21963/app/trees/${tree_id}`;
        fetch(url)
            .then((response) => response.json())
            .then((responseJson) => {
                console.log(responseJson);
                setTreeInfo(responseJson)
            }).finally(()=>{
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
            });
    }
    useEffect(()=>{
        loadTree(tree_id);
    },[])

    const _renderMeasurements = (data) => {
        return <Text>By {data.item.username} for {data.item.groupid} at {data.item.timestamp}: {data.item.measurement}</Text>
    }

    return (
    <View style={styles.background}>
        <View style={[styles.container, {flex: 1}]}>
            <TouchableOpacity onPress={()=>{props.navigation.pop()}}>
                <Text>Back</Text>
            </TouchableOpacity>
        </View>
        <View style={[styles.container, {flex: 2}]}>
            <Text style={textStyles.title}>{treeInfo.id}</Text>
            <FlatList data={treeInfo.measurements} 
                    keyExtractor={(item)=>{return (`${item.username}${item.groupid}${item.timestamp}`)}}
                    renderItem={_renderMeasurements}/>
        </View>
    </View>
    )
}
const styles = StyleSheet.create({
    background: {
        flex: 1,
        alignContent: 'center',
        backgroundColor: "white"
    },
    container: {
        backgroundColor: "white",
        alignItems: 'center',
        marginTop: 60,
        marginBottom: "21%",
        gap: 20
    }
})