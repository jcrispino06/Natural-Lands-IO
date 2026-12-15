import { Text, View, StatusBar, FlatList, StyleSheet, TouchableOpacity, useWindowDimensions, Dimensions, Pressable, ScrollView, Modal, TextInput} from 'react-native';
import MapView, { Marker, Geojson } from 'react-native-maps';
import { Location } from 'expo-location/next';
import { useState, useEffect } from 'react';
import {theme} from '../global.js'
import {textStyles} from '../styles.js'

export const TreeInfo = (props) => {
    const tree_id = props.route.params.id;
    const commonName = props.route.params.name;
    const plot_id = props.route.params.plot_id;
    const status = props.route.params.status;
    const [treeMeasurements, setTreeMeasurements] = useState({id: tree_id, measurements:[]})
    const [treeInfo, setTreeInfo] = useState({id: null, common_name: null, status: null, plot_id: null})
    const [loading, setLoading] = useState(true);
    const [measurementInput, setMeasurementIn] = useState('Measurement (in)');

    const loadTree = (id) => {
        const url = `https://ic-research2.eastus.cloudapp.azure.com:21963/app/trees/${id}`;
        fetch(url)
            .then((response) => response.json())
            .then((responseJson) => {
                console.log(responseJson);
                setTreeMeasurements(responseJson)
            }).finally(()=>{
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
            });
        const info_url = `https://ic-research2.eastus.cloudapp.azure.com:21963/app/trees/${id}/info`
        fetch(info_url).then((response) => response.json())
            .then((responseJSON) => {
                console.log(responseJSON);
                setTreeInfo(responseJSON)
            }).catch(error => {
                console.error(error);
            })
    }

    const putMeasurement = (id, measurement) => {
        const url = `https://ic-research2.eastus.cloudapp.azure.com:21963/app/trees/${id}/addMeasurement`;
        const headers = new Headers();
        headers.append("username", "jcrispino");
        headers.append("measurement", `${measurement}`);
        headers.append("group", `1`)
        fetch(url, {
            method: "POST",
            body: JSON.stringify(""),
            headers: headers
        }).then((response)=>{return response.json()})
        .then((json) => {console.log(json)})
    }
    const validateMeasurement = (measurement) => {
        try {
            if (typeof measurement.parseFloat() == "number"){
                return true;
            }
        } catch (err) {
            return false;
        }
    }

    const uploadMeasurement = (id, measurement) => {
        return -1
    } 


    useEffect(()=>{
        loadTree(tree_id);
    },[])

    const parseTime = (timeStr) => {
        const date = new Date(timeStr);
        return {
            year: date.getFullYear(),
            month: date.getMonth(),
            day: date.getDay()
        };
    }

    const _renderMeasurements = (data) => {
        const date = parseTime(data.item.timestamp);
        return  <TouchableOpacity style={[styles.row, styles.shadow]}>
                    <Text style={textStyles.body}>{data.item.username} {`${date.year}`}: {data.item.measurement} inches</Text>
                </TouchableOpacity>
    }
    const DataInput = (props) => {
        return <View style={styles.modalView}><Text>Hi!</Text></View>
    }

    return (
    <View style={styles.background}>
        <TouchableOpacity style={{backgroundColor: '#ddd', padding: 10, position: 'absolute', top: 60, left: '5%', zIndex: 999, borderRadius: 10}} onPress={()=>{props.navigation.pop()}}>
            <Text style={[textStyles.body, {textAlign: 'center'}]}>Back</Text>
        </TouchableOpacity>
        <ScrollView style={{marginVertical: 20}}>
        <View style={[styles.container, {flex: 1}]}>
            <Text style={[textStyles.title]}>Tag {treeInfo.id} Info</Text>
            <Text style={[textStyles.body]}>Common Name: {treeInfo.common_name}</Text>
            <Text style={[textStyles.body]}>Plot ID: {treeInfo.plot_id}</Text>
            <Text style={[textStyles.body]}>Status: {treeInfo.status}</Text>
        </View>
        <View style={[styles.container, {flex: 3, marginBottom: 100}]}> 
            <Text style={[textStyles.title]}>Measurements</Text>
            <View style={[{flex: 1, flexDirection: "row", backgroundColor: '#cbcbcb', padding: 10, borderRadius: 10}, styles.shadow]}>
                <TextInput editable onChangeText={text => {setMeasurementIn(text)}} placeholder={measurementInput} style={[textStyles.body, {flex: 0.5}]}/>
                <TouchableOpacity style={{backgroundColor: "#ddd", padding: 5, borderRadius: 10, flex: 0.3}}
                    onPress={()=>{putMeasurement(tree_id, measurementInput)}}>
                    <Text style={[textStyles.body, {textAlign: "center"}]}>Add</Text>
                </TouchableOpacity>
            </View>
            <View style={{}}>
                <FlatList data={treeMeasurements.measurements} 
                    keyExtractor={(item)=>{return (`${item.username}${item.groupid}${item.timestamp}`)}}
                    renderItem={_renderMeasurements}
                    scrollEnabled={false}/>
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
    },
    inputModal: {
        height: 100,
        width: 100,
        backgroundColor: "#000",
        alignSelf: 'center'
    },
})