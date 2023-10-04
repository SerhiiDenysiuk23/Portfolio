import React from 'react';
import {default as skills} from '../skills-list.json'

const Skills = () => {
  const [filterValue, setFilterValue] = React.useState<"fe" | "be">("fe")
  const [columns, setColumns] = React.useState<string[][]>([])
  const columnCount = 4

  React.useEffect(() => {
    const rowCount = Math.ceil(skills.length / columnCount);
    setColumns(Array.from({length: columnCount}, (_, i) =>
        skills.slice(i * rowCount, (i + 1) * rowCount)
      )
    )
  }, [filterValue, columnCount])

  return (
    <div className="info-block" id="skills">
      <h3>Skills</h3>

      <div className="skills-table">
        {columns.map((column, columnIndex) => (
          <div key={columnIndex} className="column">
            {column.map((str, index) => (
              <div key={index}>{str}</div>
            ))}
          </div>
        ))}
      </div>


      {/*<table>*/}
      {/*  <tr>*/}
      {/*    <td>ASP.Net</td>*/}
      {/*    <td>Entity Framework</td>*/}
      {/*    <td>React</td>*/}
      {/*  </tr>*/}
      {/*  <tr>*/}
      {/*    <td>Web API</td>*/}
      {/*    <td>MS SQL</td>*/}
      {/*    <td>Redux</td>*/}
      {/*  </tr>*/}
      {/*  <tr>*/}
      {/*    <td>GraphQL</td>*/}
      {/*    <td>JS / TS</td>*/}
      {/*    <td>RxJs</td>*/}
      {/*  </tr>*/}
      {/*  <tr>*/}
      {/*    <td>Dapper</td>*/}
      {/*    <td>HTML / CSS / SCSS</td>*/}
      {/*    <td>Git</td>*/}
      {/*  </tr>*/}
      {/*</table>*/}
    </div>
  );
};

export default Skills;