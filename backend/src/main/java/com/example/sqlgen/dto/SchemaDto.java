package com.example.sqlgen.dto;

import java.util.List;

public class SchemaDto {
    private List<TableDto> tables;
    private List<RelationshipDto> relationships;

    public List<TableDto> getTables() {
        return tables;
    }

    public void setTables(List<TableDto> tables) {
        this.tables = tables;
    }

    public List<RelationshipDto> getRelationships() {
        return relationships;
    }

    public void setRelationships(List<RelationshipDto> relationships) {
        this.relationships = relationships;
    }
}