import { Box, Paper, Typography } from '@mui/material'
import React from 'react'
import SvgComponent from '../SvgComponent'
import HeaderBtn from '../header/HeaderBtn'
import type { IconName } from '../../utils/types'

type Props = {
    icon:IconName
    title:string
    time:string
    content:string
    bgColor:string
}

const ALertListItem = ({bgColor,icon,title,time,content}: Props) => {
  return (
    <Paper
        sx={{
            padding: "16px",
            borderRadius: "8px",
            display:'flex',
            flexDirection:'column',
            gap:'12px',
            minWidth:'360px'
        }}
        >
            <Box sx={{
              display: "flex",
              alignItems:'center',
              justifyContent: "space-between",
            }}>
                <Box sx={{
                    display:'flex',
                    alignItems: "center",
                    gap: "8px",
                }}>
                    <Box sx={{
                        color:'text.secondary',
                        display:'flex',
                    }}>
                    <SvgComponent icon={icon} style={{
                        fill:'currentcolor',
                    }}/>
                    </Box>
                    <Typography
                    sx={{
                        fontFamily:'Montserrat',
                        fontWeight: "500",
                        fontSize:'15px',
                        lineHeight:'24px'
                    }}
                    >{title}</Typography>
                </Box>

                <Typography 
                sx={{
                    fontFamily: "Montserrat",
                    fontSize: '12px',
                    fontWeight: '500',
                }}
                >
                    {time}
                </Typography>
            </Box>
            <Box>
                <Typography 
                    sx={{
                        fontSize: "14px",
                        color: "text.secondary",
                        textAlign:'left'
                    }}
                >
                    {content}
                </Typography>
            </Box>
          <HeaderBtn icon="visibility" title="View All" bgcolor={bgColor}/>
        </Paper>
  )
}

export default ALertListItem